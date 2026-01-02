import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from 'src/comments/comments.service';
import { CreateCommentDto } from 'src/comments/dto/create-comment.dto';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly commentService: CommentsService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create Post' })
  @Post()
  create(
    @Body() createPostDto: CreatePostDto,
    @User() user: { userId: string; email: string },
  ) {
    return this.postsService.create(createPostDto, user.userId);
  }

  @Get()
  findAll(
    @Query()
    query: {
      page: string;
      limit: string;
      search: string;
      tag: string;
    },
  ) {
    return this.postsService.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      tag: query.tag,
    });
  }

  @Get('tags')
  async findAllTags() {
    return this.postsService.findAllTags();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update Post' })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @User() user: { userId: string; email: string },
    @Body() updatePostDto: UpdatePostDto,
  ) {
    return this.postsService.update(id, user.userId, updatePostDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete Post' })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @User() user: { userId: string; email: string },
  ) {
    return this.postsService.remove(id, user.userId);
  }

  @ApiOperation({ summary: 'Get Comments by Post' })
  @Get(':postId/comments')
  getComment(@Param('postId') postId: string) {
    return this.commentService.findAllByPost(postId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create Comment' })
  @Post(':postId/comments')
  createComment(
    @Param('postId') postId: string,
    @Body() createCommentDto: CreateCommentDto,
    @User() user: { userId: string },
  ) {
    return this.commentService.create(postId, createCommentDto, user.userId);
  }
}
