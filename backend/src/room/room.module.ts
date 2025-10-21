import { Module, forwardRef } from '@nestjs/common';
import { RoomService } from './room.service';
import { RoomController } from './room.controller';
import { GameModule } from '../game/game.module';
import { SocketModule } from '../socket/socket.module';

@Module({
  imports: [
    GameModule,
    forwardRef(() => SocketModule),  // Import SocketModule to access SocketGateway
  ],
  controllers: [RoomController],
  providers: [RoomService],
  exports: [RoomService],
})
export class RoomModule {}
