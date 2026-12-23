import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { BoardArticleService } from './board-article.service';
import { BoardArticle, BoardArticles } from '../../libs/dto/board-article/board-article';
import { AllBoardArticlesInquiry, BoardArticleInput, BoardArticlesInquiry } from '../../libs/dto/board-article/board-article.input';
import { BoardArticleUpdate } from '../../libs/dto/board-article/board-article.update';
import { AuthGuard } from '../auth/guards/auth.guard';
import { WithoutGuard } from '../auth/guards/without.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MemberType } from '../../libs/enums/member.enum';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class BoardArticleResolver {
    constructor(private readonly boardArticleService: BoardArticleService) {}

    @UseGuards(AuthGuard)
    @Mutation((returns) => BoardArticle)
    public async createBoardArticle(
        @Args('input') input: BoardArticleInput,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<BoardArticle> {
        console.log('Mutation: createBoardArticle');
        return await this.boardArticleService.createBoardArticle(memberId, input);
    }

    @UseGuards(WithoutGuard)
    @Query((returns) => BoardArticle)
    public async getBoardArticle(
        @Args('articleId') input: string,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<BoardArticle> {
        console.log('Query: getBoardArticle');
        const articleId = shapeIntoMongoObjectId(input);
        return await this.boardArticleService.getBoardArticle(memberId, articleId);
    }

    @UseGuards(AuthGuard)
    @Mutation((returns) => BoardArticle)
    public async updateBoardArticle(
        @Args('input') input: BoardArticleUpdate,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<BoardArticle> {
        console.log('Mutation: updateBoardArticle');
        input._id = shapeIntoMongoObjectId(input._id);
        return await this.boardArticleService.updateBoardArticle(memberId, input);
    }

    @UseGuards(WithoutGuard)
    @Query((returns) => BoardArticles)
    public async getBoardArticles(
        @Args('input') input: BoardArticlesInquiry,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<BoardArticles> {
        console.log('Query: getBoardArticles');
        return await this.boardArticleService.getBoardArticles(memberId, input);
    }

    @UseGuards(AuthGuard)
    @Mutation(() => BoardArticle)
    public async likeTargetBoardArticle(
        @Args('articleId') input: string,
        @AuthMember('_id') memberId: mongoose.ObjectId,
    ): Promise<BoardArticle> {
        console.log('Mutation: likeTargetBoardArticle');
        const likeRefId = shapeIntoMongoObjectId(input);
        return await this.boardArticleService.likeTargetBoardArticle(memberId, likeRefId);
    }

    /** ADMIN */

    @Roles(MemberType.ADMIN)
    @UseGuards(RolesGuard)
    @Query((returns) => BoardArticles)
    public async getAllBoardArticleByAdmin(@Args('input') input: AllBoardArticlesInquiry): Promise<BoardArticles> {
        console.log('Query: getAllBoardArticleByAdmin');
        return await this.boardArticleService.getAllBoardArticleByAdmin(input);
    }

    @Roles(MemberType.ADMIN)
    @UseGuards(RolesGuard)
    @Mutation((returns) => BoardArticle)
    public async updateBoardArticleByAdmin(@Args('input') input: BoardArticleUpdate): Promise<BoardArticle> {
        console.log('Mutation: updateBoardArticleByAdmin');
        input._id = shapeIntoMongoObjectId(input._id);
        return await this.boardArticleService.updateBoardArticleByAdmin(input);
    }

    @Roles(MemberType.ADMIN)
    @UseGuards(RolesGuard)
    @Mutation((returns) => BoardArticle)
    public async removeBoardArticleByAdmin(@Args('articleId') input: string): Promise<BoardArticle> {
        console.log('Mutation: removeBoardArticleByAdmin');
        const articleId = shapeIntoMongoObjectId(input);
        return await this.boardArticleService.removeBoardArticleByAdmin(articleId);
    }
}
