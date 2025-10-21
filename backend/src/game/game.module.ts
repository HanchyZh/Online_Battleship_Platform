import { Module } from '@nestjs/common';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { ShipPlacementService } from './ship-placement.service';
import { ViewShapingService } from './view-shaping.service';
import { SocketModule } from '../socket/socket.module';

@Module({
  imports: [SocketModule],
  controllers: [GameController],
  providers: [GameService, ShipPlacementService, ViewShapingService],
  exports: [GameService, ShipPlacementService, ViewShapingService],
})
export class GameModule {}


