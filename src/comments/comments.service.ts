import { InjectModel } from '@nestjs/mongoose';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schema/comment.schema';
import { ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModule: Model<CommentDocument>,
  ) {}
  async create(
    postId: string,
    createCommentDto: CreateCommentDto,
    userId: string,
  ) {
    const newComment = new this.commentModule({
      ...createCommentDto,
      author: userId,
      post: postId,
    });

    const savedComment = await newComment.save();

    return savedComment.populate('author', 'userName avatarUrl');
  }

  async findAllByPost(id: string) {
    return await this.commentModule
      .find({ post: id as any })
      .populate('author', 'userName avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }

  findOne(id: string) {
    return `This action returns a #${id} comment`;
  }

  async update(id: string, updateCommentDto: UpdateCommentDto, userId: string) {
    const comment = await this.commentModule.findById(id);

    if (!comment) {
      throw new Error('Didnt find the post');
    }

    if ((comment.author as any).toString() !== userId) {
      throw new ForbiddenException(
        'You cannot update this comment are not author of the comment',
      );
    }

    return await this.commentModule.findByIdAndUpdate(id, updateCommentDto, {
      new: true,
    });
  }

  async remove(id: string, userId: string) {
    const comment = await this.commentModule.findById(id);

    if (!comment) {
      throw new Error('Didnt find the post');
    }

    if ((comment.author as any).toString() !== userId) {
      throw new ForbiddenException(
        'You cannot delete this comment you are not author of comment',
      );
    }

    return await this.commentModule.findByIdAndDelete(id);
  }

  deleteByPostId(postId: string) {
    return this.commentModule.deleteMany({ post: postId as any }).exec();
  }
}
