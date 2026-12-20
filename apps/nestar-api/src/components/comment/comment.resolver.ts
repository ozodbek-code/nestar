import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { CommentService } from './comment.service';
import { Comment, Comments } from '../../libs/dto/comment/comment';
import { CommentInput, CommentsInquiry } from '../../libs/dto/comment/comment.input';
import { CommentUpdate } from '../../libs/dto/comment/comment.update';
import { AuthGuard } from '../auth/guards/auth.guard';
import { WithoutGuard } from '../auth/guards/without.guard';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class CommentResolver {
    constructor(private readonly commentService: CommentService) {}

    @UseGuards(AuthGuard)
    @Mutation((returns) => Comment)
    public async createComment(
        @Args('input') input: CommentInput,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<Comment> {
        console.log('Mutation: createComment');
        input.commentRefId = shapeIntoMongoObjectId(input.commentRefId);
        return await this.commentService.createComment(memberId, input);
    }

    @UseGuards(AuthGuard)
    @Mutation((returns) => Comment)
    public async updateComment(
        @Args('input') input: CommentUpdate,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<Comment> {
        console.log('Mutation: updateComment');
        input._id = shapeIntoMongoObjectId(input._id);
        return await this.commentService.updateComment(memberId, input);
    }

    @UseGuards(WithoutGuard)
    @Query((returns) => Comments)
    public async getComments(
        @Args('input') input: CommentsInquiry,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<Comments> {
        console.log('Query: getComments');
        input.search.commentRefId = shapeIntoMongoObjectId(input.search.commentRefId);
        const result = await this.commentService.getComments(memberId, input);
        return result;
    }
}
