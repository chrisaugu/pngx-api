import { Request, Response } from "express";
import {
  UserRequestBody,
  UserParams,
  UserQuery,
  UserResponse,
} from "./user.js";
import { User } from "../models/index.js";

export interface TypedRequestBody<T> extends Request<{}, {}, T> {}
export interface TypedRequestParams<T> extends Request<T> {}
export interface TypedRequestQuery<T> extends Request<{}, {}, {}, T> {}
export interface TypedResponse<T> extends Response<T> {}

export interface UserRequest
  extends
    TypedRequestBody<UserRequestBody>,
    TypedRequestParams<UserParams>,
    TypedRequestQuery<UserQuery> {}
export interface UserResponseTyped extends TypedResponse<UserResponse> {}

declare global {
  namespace Express {
    interface Request {
      customProp?: unknown;
      user?: User;
      userId?: string;
      requestId?: string;
      startTime: [number, number];
      ctx: {
        userId?: number;
        requestId?: string;
      };
    }

    interface Response {
      locals: Record<string, any>;
      success: (data: any, message: string, statusCode: number) => void;
      originalJson: Response["json"];
      jsonResponse: Response["json"];
    }
  }
}

declare module "request-received";
declare module "cabin";
declare module "swagger-jsdoc";
declare module "swagger-ui-express";
declare module "email-templates";
