/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    [x: string]: {};
    [x: string]: {};
    [x: string]: {};
    user?: {
      id: number;
      username: string;
      email?: string;
      fullname?: string;
      role?: string;
    };
  }
}
