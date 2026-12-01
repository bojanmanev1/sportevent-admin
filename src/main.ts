import { bootstrapApplication } from '@angular/platform-browser';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...(appConfig.providers || []),
    { provide: MAT_DATE_LOCALE, useValue: 'mk-MK' },
  ]
}).catch(err => console.error(err));
