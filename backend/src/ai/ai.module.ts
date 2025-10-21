import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { GameModule } from '../game/game.module';
import { SocketModule } from '../socket/socket.module';

@Module({
  imports: [GameModule, SocketModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}


