import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GameService } from '../game/game.service';
import { SocketGateway } from '../socket/socket.gateway';
import { GameState, Coord, AISuggestion } from '@battleship/shared';
import axios from 'axios';

export type AiProvider = 'local' | 'openai' | 'deepseek';

/**
 * AI Suggestion Service
 * Reference: AiSuggestionService.java
 * 
 * Supports multiple AI providers:
 * - Local heuristic algorithm
 * - OpenAI GPT-4
 * - DeepSeek
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private currentProvider: AiProvider;

  constructor(
    private gameService: GameService,
    private socketGateway: SocketGateway,
    private configService: ConfigService,
  ) {
    this.currentProvider = this.configService.get<AiProvider>('ai.provider', 'local');
    this.logger.log(`AI Service initialized with provider: ${this.currentProvider}`);
  }

  /**
   * Set AI provider
   */
  setProvider(provider: AiProvider): void {
    this.currentProvider = provider;
    this.logger.log(`AI provider switched to: ${provider}`);
  }

  /**
   * Get current AI provider
   */
  getProvider(): AiProvider {
    return this.currentProvider;
  }

  /**
   * Generate AI suggestion asynchronously
   * Reference: AiSuggestionService.java - generateSuggestion()
   */
  async generateSuggestion(gameId: string, playerId: string, provider?: AiProvider): Promise<void> {
    const startTime = Date.now();
    const selectedProvider = provider || this.currentProvider;

    try {
      const state = await this.gameService.getGameState(gameId);
      
      let suggestion: AISuggestion;

      // Select AI provider
      switch (selectedProvider) {
        case 'openai':
          suggestion = await this.generateOpenAISuggestion(state, playerId);
          break;
        case 'deepseek':
          suggestion = await this.generateDeepSeekSuggestion(state, playerId);
          break;
        case 'local':
        default:
          suggestion = this.generateLocalHeuristic(state, playerId);
          break;
      }
      
      suggestion.source = selectedProvider;
      suggestion.generatedAt = Date.now();
      suggestion.durationMs = Date.now() - startTime;

      // Send via WebSocket
      await this.socketGateway.sendAISuggestion(playerId, gameId, suggestion);

      this.logger.log(`AI suggestion (${selectedProvider}) generated for game ${gameId}, player ${playerId} in ${suggestion.durationMs}ms`);
    } catch (error) {
      this.logger.error(`Failed to generate suggestion: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate local heuristic suggestion
   * Reference: AiSuggestionService.java - generateLocalHeuristic() (lines 208-311)
   */
  private generateLocalHeuristic(state: GameState, playerId: string): AISuggestion {
    const myState = state.players[playerId];
    const opponentId = Object.keys(state.players).find((id) => id !== playerId);
    
    if (!opponentId) {
      throw new Error('Opponent not found');
    }

    const opponentState = state.players[opponentId];

    const hits = myState.board.attacksByMeHits;
    const misses = myState.board.attacksByMeMisses;
    const myHitsTaken = myState.board.hits;
    const myShipsRemaining = myState.board.ships.length;
    const opponentShipsRemaining = opponentState.board.ships.length;

    // All already attacked coordinates
    const alreadyAttacked = [...hits, ...misses];

    // Find all available coordinates
    const available: Coord[] = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const coord = { r, c };
        if (!this.coordIncludes(alreadyAttacked, coord)) {
          available.push(coord);
        }
      }
    }

    if (available.length === 0) {
      throw new Error('No available coordinates');
    }

    // Determine strategy
    const aggressive = myShipsRemaining >= opponentShipsRemaining;

    // Attack suggestion
    const attackTarget = this.selectAttackTarget(hits, available);
    const attackConfidence = this.calculateAttackConfidence(hits, attackTarget, alreadyAttacked.length);
    const attackReasoning = this.buildAttackReasoning(hits, attackTarget, aggressive);

    // Defense suggestion
    let defenseDetail: any = null;
    let defenseReasoning = 'All ships are in good condition. No defensive action needed.';
    let defenseAction: 'MOVE_SHIP' | 'HOLD_POSITION' = 'HOLD_POSITION';

    if (myState.board.ships.length > 0 && myHitsTaken.length > 0) {
      const mostDamagedShip = this.findMostDamagedShip(myState.board.ships);
      if (mostDamagedShip && mostDamagedShip.hitIndices.length > 0) {
        defenseDetail = {
          shipId: mostDamagedShip.id,
          shipKind: mostDamagedShip.kind,
          currentDamage: mostDamagedShip.hitIndices.length,
          totalCells: mostDamagedShip.cells.length,
        };
        defenseReasoning = `Your ${mostDamagedShip.kind} has taken ${mostDamagedShip.hitIndices.length}/${mostDamagedShip.cells.length} hits. Consider moving it to avoid being sunk.`;
        defenseAction = 'MOVE_SHIP';
      }
    }

    const suggestion: AISuggestion = {
      type: 'ATTACK',
      confidence: attackConfidence,
      detail: {
        target: attackTarget,
      },
      fullSuggestion: {
        offense: {
          action: 'ATTACK',
          target: attackTarget,
          confidence: attackConfidence,
          reasoning: attackReasoning,
        },
        defense: {
          action: defenseAction,
          detail: defenseDetail,
          reasoning: defenseReasoning,
          priority: defenseDetail && defenseDetail.currentDamage >= 2 ? 'HIGH' : 'MEDIUM',
        },
        overallStrategy: aggressive ? 'AGGRESSIVE' : 'BALANCED',
        gamePhaseAnalysis: `Local heuristic analysis: ${myShipsRemaining} ships remaining vs ${opponentShipsRemaining} opponent ships. Strategy: ${aggressive ? 'aggressive offense' : 'balanced play'}`,
      },
      source: 'local',
      generatedAt: Date.now(),
      durationMs: 0,
    };

    return suggestion;
  }

  /**
   * Select best attack target
   */
  private selectAttackTarget(hits: Coord[], available: Coord[]): Coord {
    if (hits.length > 0) {
      // Find unsunk hit and attack adjacent
      const lastHit = hits[hits.length - 1];
      const adjacents = this.getAdjacentCoords(lastHit);
      const availableAdjacents = adjacents.filter((coord) =>
        available.some((a) => a.r === coord.r && a.c === coord.c),
      );

      if (availableAdjacents.length > 0) {
        return availableAdjacents[Math.floor(Math.random() * availableAdjacents.length)];
      }
    }

    // Random attack with preference for center regions
    const centerRegion = available.filter(
      (c) => c.r >= 2 && c.r <= 7 && c.c >= 2 && c.c <= 7,
    );

    if (centerRegion.length > 0 && Math.random() < 0.7) {
      return centerRegion[Math.floor(Math.random() * centerRegion.length)];
    }

    return available[Math.floor(Math.random() * available.length)];
  }

  /**
   * Calculate attack confidence
   */
  private calculateAttackConfidence(hits: Coord[], target: Coord, totalAttacks: number): number {
    if (hits.length > 0) {
      for (const hit of hits) {
        if (Math.abs(hit.r - target.r) + Math.abs(hit.c - target.c) === 1) {
          return 0.75; // High confidence for adjacent to hit
        }
      }
    }

    // Center region has medium confidence
    if (target.r >= 2 && target.r <= 7 && target.c >= 2 && target.c <= 7) {
      return 0.55;
    }

    return 0.4; // Low confidence for random
  }

  /**
   * Build attack reasoning
   */
  private buildAttackReasoning(hits: Coord[], target: Coord, aggressive: boolean): string {
    if (hits.length > 0) {
      for (const hit of hits) {
        if (Math.abs(hit.r - target.r) + Math.abs(hit.c - target.c) === 1) {
          return `Target (${target.r},${target.c}) is adjacent to previous hit at (${hit.r},${hit.c}). May be part of the same ship (though ship could have moved).`;
        }
      }
    }

    if (target.r >= 2 && target.r <= 7 && target.c >= 2 && target.c <= 7) {
      return `Target (${target.r},${target.c}) is in the center region where ships are commonly placed. ${aggressive ? 'Aggressive' : 'Balanced'} strategy suggests exploring this area.`;
    }

    return `Target (${target.r},${target.c}) selected for exploration. No specific pattern detected yet.`;
  }

  /**
   * Find most damaged ship
   */
  private findMostDamagedShip(ships: any[]): any | null {
    return ships
      .filter((ship) => ship.hitIndices.length > 0)
      .reduce((max, ship) => 
        ship.hitIndices.length > (max?.hitIndices.length || 0) ? ship : max,
        null
      );
  }

  /**
   * Get adjacent coordinates
   */
  private getAdjacentCoords(coord: Coord): Coord[] {
    const adjacents: Coord[] = [];
    const directions = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    for (const [dr, dc] of directions) {
      const r = coord.r + dr;
      const c = coord.c + dc;
      if (r >= 0 && r < 10 && c >= 0 && c < 10) {
        adjacents.push({ r, c });
      }
    }

    return adjacents;
  }

  /**
   * Check if coord is in array
   */
  private coordIncludes(coords: Coord[], target: Coord): boolean {
    return coords.some((c) => c.r === target.r && c.c === target.c);
  }

  /**
   * Generate OpenAI suggestion
   */
  private async generateOpenAISuggestion(state: GameState, playerId: string): Promise<AISuggestion> {
    const apiKey = this.configService.get<string>('ai.openai.apiKey');
    const baseUrl = this.configService.get<string>('ai.openai.baseUrl');
    const model = this.configService.get<string>('ai.openai.model');
    const maxTokens = this.configService.get<number>('ai.openai.maxTokens');
    const timeout = this.configService.get<number>('ai.openai.timeout');

    if (!apiKey) {
      throw new BadRequestException('OpenAI API key not configured');
    }

    const myState = state.players[playerId];
    const opponentId = Object.keys(state.players).find((id) => id !== playerId);
    
    if (!opponentId) {
      throw new Error('Opponent not found');
    }
    
    const opponentState = state.players[opponentId];

    // Build prompt
    const prompt = this.buildPrompt(state, playerId, myState, opponentState);

    try {
      const response = await axios.post(
        `${baseUrl}/chat/completions`,
        {
          model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert Battleship game AI assistant. Analyze the game state and provide strategic attack and defense suggestions in JSON format.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: maxTokens,
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout,
        },
      );

      return this.parseAIResponse(response.data.choices[0].message.content, myState, opponentState);
    } catch (error) {
      this.logger.error(`OpenAI API error: ${error.message}`);
      // Fallback to local heuristic
      this.logger.warn('Falling back to local heuristic');
      return this.generateLocalHeuristic(state, playerId);
    }
  }

  /**
   * Generate DeepSeek suggestion
   */
  private async generateDeepSeekSuggestion(state: GameState, playerId: string): Promise<AISuggestion> {
    const apiKey = this.configService.get<string>('ai.deepseek.apiKey');
    const baseUrl = this.configService.get<string>('ai.deepseek.baseUrl');
    const model = this.configService.get<string>('ai.deepseek.model');
    const maxTokens = this.configService.get<number>('ai.deepseek.maxTokens');
    const timeout = this.configService.get<number>('ai.deepseek.timeout');

    if (!apiKey) {
      throw new BadRequestException('DeepSeek API key not configured');
    }

    const myState = state.players[playerId];
    const opponentId = Object.keys(state.players).find((id) => id !== playerId);
    
    if (!opponentId) {
      throw new Error('Opponent not found');
    }
    
    const opponentState = state.players[opponentId];

    // Build prompt
    const prompt = this.buildPrompt(state, playerId, myState, opponentState);

    try {
      const response = await axios.post(
        `${baseUrl}/chat/completions`,
        {
          model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert Battleship game AI assistant. Analyze the game state and provide strategic attack and defense suggestions in JSON format.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: maxTokens,
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout,
        },
      );

      return this.parseAIResponse(response.data.choices[0].message.content, myState, opponentState);
    } catch (error) {
      this.logger.error(`DeepSeek API error: ${error.message}`);
      // Fallback to local heuristic
      this.logger.warn('Falling back to local heuristic');
      return this.generateLocalHeuristic(state, playerId);
    }
  }

  /**
   * Build prompt for AI providers
   */
  private buildPrompt(state: GameState, playerId: string, myState: any, opponentState: any): string {
    const hits = myState.board.attacksByMeHits;
    const misses = myState.board.attacksByMeMisses;
    const myHitsTaken = myState.board.hits;
    const myShipsRemaining = myState.board.ships.length;
    const opponentShipsRemaining = opponentState.board.ships.length;

    return `
You are playing a Battleship game. Analyze the current situation and suggest the best move.

Game State:
- Current Turn: ${state.turn}
- My Ships Remaining: ${myShipsRemaining}
- Opponent Ships Remaining: ${opponentShipsRemaining}
- My Successful Hits: ${hits.length} (Coordinates: ${JSON.stringify(hits)})
- My Misses: ${misses.length}
- Hits I've Taken: ${myHitsTaken.length}

Available Actions:
1. ATTACK: Choose a coordinate (row: 0-9, column: 0-9) to attack
2. DEFENSE: Suggest whether to move damaged ships

Please respond with a JSON object in this exact format:
{
  "attack": {
    "target": { "r": 0, "c": 0 },
    "confidence": 0.75,
    "reasoning": "Explanation of why this is a good target"
  },
  "defense": {
    "action": "MOVE_SHIP" or "HOLD_POSITION",
    "reasoning": "Explanation of defensive strategy",
    "priority": "HIGH" or "MEDIUM" or "LOW"
  },
  "strategy": "AGGRESSIVE" or "BALANCED"
}

Consider:
- Previous hits might indicate ship locations (but ships can move!)
- Center regions (2-7, 2-7) are common ship placement areas
- If you've hit a ship, adjacent cells are worth checking
- Balance offense and defense based on remaining ships
    `.trim();
  }

  /**
   * Parse AI provider response
   */
  private parseAIResponse(content: string, myState: any, opponentState: any): AISuggestion {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Validate target coordinates
      if (!parsed.attack?.target || 
          typeof parsed.attack.target.r !== 'number' || 
          typeof parsed.attack.target.c !== 'number' ||
          parsed.attack.target.r < 0 || parsed.attack.target.r > 9 ||
          parsed.attack.target.c < 0 || parsed.attack.target.c > 9) {
        throw new Error('Invalid target coordinates');
      }

      const suggestion: AISuggestion = {
        type: 'ATTACK',
        confidence: parsed.attack.confidence || 0.5,
        detail: {
          target: parsed.attack.target,
        },
        fullSuggestion: {
          offense: {
            action: 'ATTACK',
            target: parsed.attack.target,
            confidence: parsed.attack.confidence || 0.5,
            reasoning: parsed.attack.reasoning || 'AI-generated suggestion',
          },
          defense: {
            action: parsed.defense?.action || 'HOLD_POSITION',
            detail: undefined,
            reasoning: parsed.defense?.reasoning || 'No defensive action needed',
            priority: parsed.defense?.priority || 'MEDIUM',
          },
          overallStrategy: parsed.strategy || 'BALANCED',
          gamePhaseAnalysis: `AI analysis: ${myState.board.ships.length} ships vs ${opponentState.board.ships.length} opponent ships. Strategy: ${parsed.strategy || 'balanced'}`,
        },
        source: 'ai',
        generatedAt: Date.now(),
        durationMs: 0,
      };

      return suggestion;
    } catch (error) {
      this.logger.error(`Failed to parse AI response: ${error.message}`);
      this.logger.debug(`AI response content: ${content}`);
      throw new Error('Failed to parse AI suggestion');
    }
  }
}


