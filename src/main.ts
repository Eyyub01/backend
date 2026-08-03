import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { exercisesProxy, experimentsProxy } from './proxy.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });

  app.use('/exercises', exercisesProxy);
  app.use('/exercises/*splat', exercisesProxy);
  app.use('/experiments', experimentsProxy);
  app.use('/experiments/*splat', experimentsProxy);

  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
