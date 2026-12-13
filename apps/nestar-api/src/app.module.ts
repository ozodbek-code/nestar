import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule} from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { AppResolver } from './app.resolver';
import { ComponentsModule } from './components/components.module';
import { DatabaseModule } from './database/database.module';
import { T } from './libs/types/common';

@Module({
  imports: [
    ConfigModule.forRoot(), // Environmental variable larni oqish uchun kerak
    GraphQLModule.forRoot({ 
      driver: ApolloDriver, // NestJS'da GraphQL'ni Apollo Server orqali ishga tushiradi. Apollo Server GraphQL so'rovlarini qabul qiladi va javob qaytaradi.
      playground: true,
      uploads: false,
      autoSchemaFile: true,
      formatError: (error: T) => {
        const graphQLFormattedError = {
          code: error?.extensions?.code,
          message:
           error?.extensions?.exection?.response?.message || error?.extensions?.response?.message || error?.message,
        };
        console.log("GRAPHQL GLOBAL ERROR:", graphQLFormattedError);
        return graphQLFormattedError;
      },
    }),
    ComponentsModule, // HTTP connection
    DatabaseModule, // TCP connection
  ],
  controllers: [AppController],
  providers: [AppService, AppResolver,],
})
export class AppModule {}
