import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

// Fastify plugins - use dynamic import or type assertion
const fastifyCookie = require('@fastify/cookie');
const fastifyHelmet = require('@fastify/helmet');

async function bootstrap() {
  // Create NestJS app with Fastify adapter
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true }),
  );

  const configService = app.get(ConfigService);
  const config = configService.get('jwt');
  const port = configService.get('port', 3000);
  const nodeEnv = configService.get('nodeEnv', 'development');

  // Register Fastify plugins BEFORE any middleware
  await app.register(fastifyCookie, {
    secret: config.secret, // for signed cookies
    parseOptions: {}  // options for parsing cookies
  });
  
  await app.register(fastifyHelmet, {
    contentSecurityPolicy: false,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Enable CORS
  app.enableCors({
    origin: configService.get('cors.origin', 'http://localhost:3001'),
    credentials: true,
  });

  // Swagger API documentation (development only)
  if (nodeEnv === 'development') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('BattleShip API')
      .setDescription('BattleShip Game REST API Documentation')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port, '0.0.0.0');
  
  console.log('='.repeat(50));
  console.log(`🚀 BattleShip Backend started`);
  console.log(`📡 Server running on: http://localhost:${port}`);
  console.log(`🔌 Socket.IO available on: ws://localhost:${port}`);
  if (nodeEnv === 'development') {
    console.log(`📚 API Docs: http://localhost:${port}/api/docs`);
  }
  console.log(`🌍 Environment: ${nodeEnv}`);
  console.log('='.repeat(50));
}

bootstrap();
