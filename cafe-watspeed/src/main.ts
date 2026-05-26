import { NestFactory, Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import hbs from 'hbs';
import { join } from 'node:path';
import { AppModule } from './app.module';

/**
 * Main entry point for the application. Bootstraps the NestJS app and starts listening on the specified port.
 * It also sets up global validation pipes to ensure incoming requests are validated according to the defined DTOs.
 *
 * @async
 * @returns {Promise<void>}
 */
export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(
    // Ensure incoming requests are validated according to the defined DTOs
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Cafe WatSPEED API')
    .setDescription('API documentation for Cafe WatSPEED platform')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document);

  // Handlebars configuration
  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  hbs.registerPartials(join(__dirname, '..', 'views', 'partials'));

  await app.listen(process.env.PORT ?? 3000);
}

/**
 * Only run bootstrap if this file is executed directly
 */
/* istanbul ignore next */
if (require.main === module) {
  void bootstrap();
}
