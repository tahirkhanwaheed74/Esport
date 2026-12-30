import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { Test } from './test.entity.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'esport_backend',
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const nodeEnv = config.get<string>('NODE_ENV', 'development');
        const isProduction = nodeEnv === 'production';
        const prefix = isProduction ? 'LIVE_DB' : 'LOCAL_DB';
        const rawPort = config.getOrThrow<string>(`${prefix}_PORT`);
        const port = Number(rawPort);
        if (!Number.isInteger(port) || port <= 0) {
          throw new Error(`Invalid ${prefix}_PORT: ${rawPort}`);
        }
        return {
          type: 'postgres',
          host: config.getOrThrow<string>(`${prefix}_HOST`),
          port,
          username: config.getOrThrow<string>(`${prefix}_USERNAME`),
          password: config.getOrThrow<string>(`${prefix}_PASSWORD`),
          database: config.getOrThrow<string>(`${prefix}_DATABASE`),
          autoLoadEntities: true,
          synchronize: nodeEnv === 'development',
        };
      },
    }),
    TypeOrmModule.forFeature([Test]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
