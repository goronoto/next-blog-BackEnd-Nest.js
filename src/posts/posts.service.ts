import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from './schema/post.entity';
import { CommentsService } from 'src/comments/comments.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    private readonly commentService: CommentsService,
  ) {}

  create(createPostDto: CreatePostDto, userId: string) {
    const newPost = new this.postModel({
      ...createPostDto,
      author: userId,
    });

    return newPost.save();
  }

  async findAll(query: {
    page: string;
    limit: string;
    search: string;
    tag?: string;
  }) {
    const pageNumber = parseInt(query.page) || 1;
    const limitNumber = parseInt(query.limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    let filter: any = {};

    if (query.search) {
      filter = {
        $or: [
          { title: { $regex: query.search, $options: 'i' } },
          { content: { $regex: query.search, $options: 'i' } },
        ],
      };
    }

    if (query.tag) {
      filter.tags = query.tag;
    }

    const totalPosts = await this.postModel.countDocuments(filter).exec();

    const totalPages = Math.round(totalPosts / 12);

    const posts = await this.postModel
      .find(filter)
      .limit(limitNumber)
      .skip(skip)
      .populate('author', 'userName avatarUrl')
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return {
      posts: posts,
      total: totalPages,
    };
  }

  findAllTags() {
    return this.postModel.distinct('tags');
  }

  findOne(id: string) {
    return this.postModel
      .findById(id)
      .populate('author', 'email userName')
      .exec();
  }

  async update(postId: string, userId: string, updatePostDto: UpdatePostDto) {
    const post = await this.postModel.findById(postId).exec();

    if (!post) {
      throw new Error('Post not found');
    }

    if ((post.author as any).toString() !== userId) {
      throw new ForbiddenException(
        'You are not authorized to update this post',
      );
    }

    return this.postModel.findByIdAndUpdate(postId, updatePostDto, {
      new: true,
    });
  }

  async remove(id: string, userId: string) {
    const post = await this.postModel.findById(id);

    if (!post) {
      throw new Error('Post not found');
    }

    if ((post.author as any).toString() !== userId) {
      throw new ForbiddenException(
        'You are not authorized to delete this post',
      );
    }

    await this.commentService.deleteByPostId(id);

    return this.postModel.findByIdAndDelete(id);
  }
}
