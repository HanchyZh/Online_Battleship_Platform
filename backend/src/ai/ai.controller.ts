import { Controller, Post, Get, Put, Param, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiService, AiProvider } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('ai')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(private aiService: AiService) {}

  /**
   * Request AI suggestion
   * POST /api/games/:gameId/suggest
   */
  @Post('api/games/:gameId/suggest')
  @ApiOperation({ summary: 'Request AI suggestion' })
  @ApiResponse({ status: 202, description: 'Suggestion request accepted' })
  async requestSuggestion(
    @Param('gameId') gameId: string,
    @Body() body: { provider?: AiProvider },
    @CurrentUser() user: { userId: string },
  ): Promise<{ message: string; status: string; provider: string }> {
    const provider = body.provider || this.aiService.getProvider();
    
    // Generate asynchronously
    this.aiService.generateSuggestion(gameId, user.userId, provider).catch((error) => {
      this.logger.error(`AI suggestion error (${provider}): ${error.message}`);
    });

    return {
      message: 'Suggestion request accepted',
      status: 'processing',
      provider,
    };
  }

  /**
   * Get current AI provider
   * GET /api/games/ai/provider
   */
  @Get('api/games/ai/provider')
  @ApiOperation({ summary: 'Get current AI provider' })
  @ApiResponse({ status: 200, description: 'Current AI provider' })
  getProvider(): { provider: AiProvider } {
    return {
      provider: this.aiService.getProvider(),
    };
  }

  /**
   * Set AI provider
   * PUT /api/games/ai/provider
   */
  @Put('api/games/ai/provider')
  @ApiOperation({ summary: 'Set AI provider' })
  @ApiResponse({ status: 200, description: 'AI provider updated' })
  setProvider(
    @Body() body: { provider: AiProvider },
  ): { provider: AiProvider; message: string } {
    this.aiService.setProvider(body.provider);
    this.logger.log(`AI provider changed to: ${body.provider}`);
    
    return {
      provider: body.provider,
      message: `AI provider switched to ${body.provider}`,
    };
  }
}


