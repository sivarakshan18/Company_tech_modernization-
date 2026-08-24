import * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../models.js";
import { type PrismaClient } from "./class.js";
export type * from '../models.js';
export type DMMF = typeof runtime.DMMF;
export type PrismaPromise<T> = runtime.Types.Public.PrismaPromise<T>;
export declare const PrismaClientKnownRequestError: typeof runtime.PrismaClientKnownRequestError;
export type PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
export declare const PrismaClientUnknownRequestError: typeof runtime.PrismaClientUnknownRequestError;
export type PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
export declare const PrismaClientRustPanicError: typeof runtime.PrismaClientRustPanicError;
export type PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
export declare const PrismaClientInitializationError: typeof runtime.PrismaClientInitializationError;
export type PrismaClientInitializationError = runtime.PrismaClientInitializationError;
export declare const PrismaClientValidationError: typeof runtime.PrismaClientValidationError;
export type PrismaClientValidationError = runtime.PrismaClientValidationError;
export declare const sql: typeof runtime.sqltag;
export declare const empty: runtime.Sql;
export declare const join: typeof runtime.join;
export declare const raw: typeof runtime.raw;
export declare const Sql: typeof runtime.Sql;
export type Sql = runtime.Sql;
export declare const Decimal: typeof runtime.Decimal;
export type Decimal = runtime.Decimal;
export type DecimalJsLike = runtime.DecimalJsLike;
export type Extension = runtime.Types.Extensions.UserArgs;
export declare const getExtensionContext: typeof runtime.Extensions.getExtensionContext;
export type Args<T, F extends runtime.Operation> = runtime.Types.Public.Args<T, F>;
export type Payload<T, F extends runtime.Operation = never> = runtime.Types.Public.Payload<T, F>;
export type Result<T, A, F extends runtime.Operation> = runtime.Types.Public.Result<T, A, F>;
export type Exact<A, W> = runtime.Types.Public.Exact<A, W>;
export type PrismaVersion = {
    client: string;
    engine: string;
};
export declare const prismaVersion: PrismaVersion;
export type Bytes = runtime.Bytes;
export type JsonObject = runtime.JsonObject;
export type JsonArray = runtime.JsonArray;
export type JsonValue = runtime.JsonValue;
export type InputJsonObject = runtime.InputJsonObject;
export type InputJsonArray = runtime.InputJsonArray;
export type InputJsonValue = runtime.InputJsonValue;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: runtime.DbNullClass;
export declare const JsonNull: runtime.JsonNullClass;
export declare const AnyNull: runtime.AnyNullClass;
type SelectAndInclude = {
    select: any;
    include: any;
};
type SelectAndOmit = {
    select: any;
    omit: any;
};
type Prisma__Pick<T, K extends keyof T> = {
    [P in K]: T[P];
};
export type Enumerable<T> = T | Array<T>;
export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
};
export type PrismaClientConstructorArgs<Options extends PrismaClientOptions> = [
    PrismaClientOptions
] extends [Options] ? PrismaClientOptions : Subset<Options, PrismaClientOptions>;
export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
} & (T extends SelectAndInclude ? 'Please either choose `select` or `include`.' : T extends SelectAndOmit ? 'Please either choose `select` or `omit`.' : {});
export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
} & K;
type Without<T, U> = {
    [P in Exclude<keyof T, keyof U>]?: never;
};
export type XOR<T, U> = T extends object ? U extends object ? ((Without<T, U> & U) | (Without<U, T> & T)) & object : U : T;
type IsObject<T extends any> = T extends Array<any> ? False : T extends Date ? False : T extends Uint8Array ? False : T extends BigInt ? False : T extends object ? True : False;
export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T;
type __Either<O extends object, K extends Key> = Omit<O, K> & {
    [P in K]: Prisma__Pick<O, P & keyof O>;
}[K];
type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>;
type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>;
type _Either<O extends object, K extends Key, strict extends Boolean> = {
    1: EitherStrict<O, K>;
    0: EitherLoose<O, K>;
}[strict];
export type Either<O extends object, K extends Key, strict extends Boolean = 1> = O extends unknown ? _Either<O, K, strict> : never;
export type Union = any;
export type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K];
} & {};
export type IntersectOf<U extends Union> = (U extends unknown ? (k: U) => void : never) extends (k: infer I) => void ? I : never;
export type Overwrite<O extends object, O1 extends object> = {
    [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
} & {};
type _Merge<U extends object> = IntersectOf<Overwrite<U, {
    [K in keyof U]-?: At<U, K>;
}>>;
type Key = string | number | symbol;
type AtStrict<O extends object, K extends Key> = O[K & keyof O];
type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
    1: AtStrict<O, K>;
    0: AtLoose<O, K>;
}[strict];
export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
} & {};
export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
} & {};
type _Record<K extends keyof any, T> = {
    [P in K]: T;
};
type NoExpand<T> = T extends unknown ? T : never;
export type AtLeast<O extends object, K extends string> = NoExpand<O extends unknown ? (K extends keyof O ? {
    [P in K]: O[P];
} & O : O) | {
    [P in keyof O as P extends K ? P : never]-?: O[P];
} & O : never>;
type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;
export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;
export type Boolean = True | False;
export type True = 1;
export type False = 0;
export type Not<B extends Boolean> = {
    0: 1;
    1: 0;
}[B];
export type Extends<A1 extends any, A2 extends any> = [A1] extends [never] ? 0 : A1 extends A2 ? 1 : 0;
export type Has<U extends Union, U1 extends Union> = Not<Extends<Exclude<U1, U>, U1>>;
export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
        0: 0;
        1: 1;
    };
    1: {
        0: 1;
        1: 1;
    };
}[B1][B2];
export type Keys<U extends Union> = U extends unknown ? keyof U : never;
export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O ? O[P] : never;
} : never;
type FieldPaths<T, U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>> = IsObject<T> extends True ? U : T;
export type GetHavingFields<T> = {
    [K in keyof T]: Or<Or<Extends<'OR', K>, Extends<'AND', K>>, Extends<'NOT', K>> extends True ? T[K] extends infer TK ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never> : never : {} extends FieldPaths<T[K]> ? never : K;
}[keyof T];
type _TupleToUnion<T> = T extends (infer E)[] ? E : never;
type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>;
export type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T;
export type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>;
export type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T;
export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>;
type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>;
export declare const ModelName: {
    readonly Employee: "Employee";
    readonly EmployeeSkill: "EmployeeSkill";
    readonly BusinessCapability: "BusinessCapability";
    readonly Project: "Project";
    readonly ProjectStatusHistory: "ProjectStatusHistory";
    readonly Technology: "Technology";
    readonly TechnologyRecommendation: "TechnologyRecommendation";
    readonly Feature: "Feature";
    readonly FeatureTechnology: "FeatureTechnology";
    readonly ProjectTechnology: "ProjectTechnology";
    readonly ProjectEmployee: "ProjectEmployee";
    readonly MetricDefinition: "MetricDefinition";
    readonly MetricValue: "MetricValue";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export interface TypeMapCb<GlobalOmitOptions = {}> extends runtime.Types.Utils.Fn<{
    extArgs: runtime.Types.Extensions.InternalArgs;
}, runtime.Types.Utils.Record<string, any>> {
    returns: TypeMap<this['params']['extArgs'], GlobalOmitOptions>;
}
export type TypeMap<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
        omit: GlobalOmitOptions;
    };
    meta: {
        modelProps: "employee" | "employeeSkill" | "businessCapability" | "project" | "projectStatusHistory" | "technology" | "technologyRecommendation" | "feature" | "featureTechnology" | "projectTechnology" | "projectEmployee" | "metricDefinition" | "metricValue";
        txIsolationLevel: TransactionIsolationLevel;
    };
    model: {
        Employee: {
            payload: Prisma.$EmployeePayload<ExtArgs>;
            fields: Prisma.EmployeeFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.EmployeeFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.EmployeeFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                findFirst: {
                    args: Prisma.EmployeeFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.EmployeeFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                findMany: {
                    args: Prisma.EmployeeFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>[];
                };
                create: {
                    args: Prisma.EmployeeCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                createMany: {
                    args: Prisma.EmployeeCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.EmployeeCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>[];
                };
                delete: {
                    args: Prisma.EmployeeDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                update: {
                    args: Prisma.EmployeeUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                deleteMany: {
                    args: Prisma.EmployeeDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.EmployeeUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.EmployeeUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>[];
                };
                upsert: {
                    args: Prisma.EmployeeUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeePayload>;
                };
                aggregate: {
                    args: Prisma.EmployeeAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateEmployee>;
                };
                groupBy: {
                    args: Prisma.EmployeeGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.EmployeeGroupByOutputType>[];
                };
                count: {
                    args: Prisma.EmployeeCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.EmployeeCountAggregateOutputType> | number;
                };
            };
        };
        EmployeeSkill: {
            payload: Prisma.$EmployeeSkillPayload<ExtArgs>;
            fields: Prisma.EmployeeSkillFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.EmployeeSkillFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.EmployeeSkillFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                findFirst: {
                    args: Prisma.EmployeeSkillFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.EmployeeSkillFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                findMany: {
                    args: Prisma.EmployeeSkillFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>[];
                };
                create: {
                    args: Prisma.EmployeeSkillCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                createMany: {
                    args: Prisma.EmployeeSkillCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.EmployeeSkillCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>[];
                };
                delete: {
                    args: Prisma.EmployeeSkillDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                update: {
                    args: Prisma.EmployeeSkillUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                deleteMany: {
                    args: Prisma.EmployeeSkillDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.EmployeeSkillUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.EmployeeSkillUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>[];
                };
                upsert: {
                    args: Prisma.EmployeeSkillUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$EmployeeSkillPayload>;
                };
                aggregate: {
                    args: Prisma.EmployeeSkillAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateEmployeeSkill>;
                };
                groupBy: {
                    args: Prisma.EmployeeSkillGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.EmployeeSkillGroupByOutputType>[];
                };
                count: {
                    args: Prisma.EmployeeSkillCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.EmployeeSkillCountAggregateOutputType> | number;
                };
            };
        };
        BusinessCapability: {
            payload: Prisma.$BusinessCapabilityPayload<ExtArgs>;
            fields: Prisma.BusinessCapabilityFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.BusinessCapabilityFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.BusinessCapabilityFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                findFirst: {
                    args: Prisma.BusinessCapabilityFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.BusinessCapabilityFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                findMany: {
                    args: Prisma.BusinessCapabilityFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>[];
                };
                create: {
                    args: Prisma.BusinessCapabilityCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                createMany: {
                    args: Prisma.BusinessCapabilityCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.BusinessCapabilityCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>[];
                };
                delete: {
                    args: Prisma.BusinessCapabilityDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                update: {
                    args: Prisma.BusinessCapabilityUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                deleteMany: {
                    args: Prisma.BusinessCapabilityDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.BusinessCapabilityUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.BusinessCapabilityUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>[];
                };
                upsert: {
                    args: Prisma.BusinessCapabilityUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$BusinessCapabilityPayload>;
                };
                aggregate: {
                    args: Prisma.BusinessCapabilityAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateBusinessCapability>;
                };
                groupBy: {
                    args: Prisma.BusinessCapabilityGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.BusinessCapabilityGroupByOutputType>[];
                };
                count: {
                    args: Prisma.BusinessCapabilityCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.BusinessCapabilityCountAggregateOutputType> | number;
                };
            };
        };
        Project: {
            payload: Prisma.$ProjectPayload<ExtArgs>;
            fields: Prisma.ProjectFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ProjectFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ProjectFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                findFirst: {
                    args: Prisma.ProjectFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ProjectFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                findMany: {
                    args: Prisma.ProjectFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>[];
                };
                create: {
                    args: Prisma.ProjectCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                createMany: {
                    args: Prisma.ProjectCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ProjectCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>[];
                };
                delete: {
                    args: Prisma.ProjectDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                update: {
                    args: Prisma.ProjectUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                deleteMany: {
                    args: Prisma.ProjectDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ProjectUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ProjectUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>[];
                };
                upsert: {
                    args: Prisma.ProjectUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectPayload>;
                };
                aggregate: {
                    args: Prisma.ProjectAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateProject>;
                };
                groupBy: {
                    args: Prisma.ProjectGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ProjectCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectCountAggregateOutputType> | number;
                };
            };
        };
        ProjectStatusHistory: {
            payload: Prisma.$ProjectStatusHistoryPayload<ExtArgs>;
            fields: Prisma.ProjectStatusHistoryFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ProjectStatusHistoryFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ProjectStatusHistoryFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                findFirst: {
                    args: Prisma.ProjectStatusHistoryFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ProjectStatusHistoryFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                findMany: {
                    args: Prisma.ProjectStatusHistoryFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>[];
                };
                create: {
                    args: Prisma.ProjectStatusHistoryCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                createMany: {
                    args: Prisma.ProjectStatusHistoryCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ProjectStatusHistoryCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>[];
                };
                delete: {
                    args: Prisma.ProjectStatusHistoryDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                update: {
                    args: Prisma.ProjectStatusHistoryUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                deleteMany: {
                    args: Prisma.ProjectStatusHistoryDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ProjectStatusHistoryUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ProjectStatusHistoryUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>[];
                };
                upsert: {
                    args: Prisma.ProjectStatusHistoryUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectStatusHistoryPayload>;
                };
                aggregate: {
                    args: Prisma.ProjectStatusHistoryAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateProjectStatusHistory>;
                };
                groupBy: {
                    args: Prisma.ProjectStatusHistoryGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectStatusHistoryGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ProjectStatusHistoryCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectStatusHistoryCountAggregateOutputType> | number;
                };
            };
        };
        Technology: {
            payload: Prisma.$TechnologyPayload<ExtArgs>;
            fields: Prisma.TechnologyFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.TechnologyFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.TechnologyFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                findFirst: {
                    args: Prisma.TechnologyFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.TechnologyFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                findMany: {
                    args: Prisma.TechnologyFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>[];
                };
                create: {
                    args: Prisma.TechnologyCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                createMany: {
                    args: Prisma.TechnologyCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.TechnologyCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>[];
                };
                delete: {
                    args: Prisma.TechnologyDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                update: {
                    args: Prisma.TechnologyUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                deleteMany: {
                    args: Prisma.TechnologyDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.TechnologyUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.TechnologyUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>[];
                };
                upsert: {
                    args: Prisma.TechnologyUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyPayload>;
                };
                aggregate: {
                    args: Prisma.TechnologyAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateTechnology>;
                };
                groupBy: {
                    args: Prisma.TechnologyGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.TechnologyGroupByOutputType>[];
                };
                count: {
                    args: Prisma.TechnologyCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.TechnologyCountAggregateOutputType> | number;
                };
            };
        };
        TechnologyRecommendation: {
            payload: Prisma.$TechnologyRecommendationPayload<ExtArgs>;
            fields: Prisma.TechnologyRecommendationFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.TechnologyRecommendationFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.TechnologyRecommendationFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                findFirst: {
                    args: Prisma.TechnologyRecommendationFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.TechnologyRecommendationFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                findMany: {
                    args: Prisma.TechnologyRecommendationFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>[];
                };
                create: {
                    args: Prisma.TechnologyRecommendationCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                createMany: {
                    args: Prisma.TechnologyRecommendationCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.TechnologyRecommendationCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>[];
                };
                delete: {
                    args: Prisma.TechnologyRecommendationDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                update: {
                    args: Prisma.TechnologyRecommendationUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                deleteMany: {
                    args: Prisma.TechnologyRecommendationDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.TechnologyRecommendationUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.TechnologyRecommendationUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>[];
                };
                upsert: {
                    args: Prisma.TechnologyRecommendationUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$TechnologyRecommendationPayload>;
                };
                aggregate: {
                    args: Prisma.TechnologyRecommendationAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateTechnologyRecommendation>;
                };
                groupBy: {
                    args: Prisma.TechnologyRecommendationGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.TechnologyRecommendationGroupByOutputType>[];
                };
                count: {
                    args: Prisma.TechnologyRecommendationCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.TechnologyRecommendationCountAggregateOutputType> | number;
                };
            };
        };
        Feature: {
            payload: Prisma.$FeaturePayload<ExtArgs>;
            fields: Prisma.FeatureFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.FeatureFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.FeatureFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                findFirst: {
                    args: Prisma.FeatureFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.FeatureFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                findMany: {
                    args: Prisma.FeatureFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>[];
                };
                create: {
                    args: Prisma.FeatureCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                createMany: {
                    args: Prisma.FeatureCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.FeatureCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>[];
                };
                delete: {
                    args: Prisma.FeatureDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                update: {
                    args: Prisma.FeatureUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                deleteMany: {
                    args: Prisma.FeatureDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.FeatureUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.FeatureUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>[];
                };
                upsert: {
                    args: Prisma.FeatureUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeaturePayload>;
                };
                aggregate: {
                    args: Prisma.FeatureAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateFeature>;
                };
                groupBy: {
                    args: Prisma.FeatureGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FeatureGroupByOutputType>[];
                };
                count: {
                    args: Prisma.FeatureCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FeatureCountAggregateOutputType> | number;
                };
            };
        };
        FeatureTechnology: {
            payload: Prisma.$FeatureTechnologyPayload<ExtArgs>;
            fields: Prisma.FeatureTechnologyFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.FeatureTechnologyFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.FeatureTechnologyFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                findFirst: {
                    args: Prisma.FeatureTechnologyFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.FeatureTechnologyFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                findMany: {
                    args: Prisma.FeatureTechnologyFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>[];
                };
                create: {
                    args: Prisma.FeatureTechnologyCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                createMany: {
                    args: Prisma.FeatureTechnologyCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.FeatureTechnologyCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>[];
                };
                delete: {
                    args: Prisma.FeatureTechnologyDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                update: {
                    args: Prisma.FeatureTechnologyUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                deleteMany: {
                    args: Prisma.FeatureTechnologyDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.FeatureTechnologyUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.FeatureTechnologyUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>[];
                };
                upsert: {
                    args: Prisma.FeatureTechnologyUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FeatureTechnologyPayload>;
                };
                aggregate: {
                    args: Prisma.FeatureTechnologyAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateFeatureTechnology>;
                };
                groupBy: {
                    args: Prisma.FeatureTechnologyGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FeatureTechnologyGroupByOutputType>[];
                };
                count: {
                    args: Prisma.FeatureTechnologyCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FeatureTechnologyCountAggregateOutputType> | number;
                };
            };
        };
        ProjectTechnology: {
            payload: Prisma.$ProjectTechnologyPayload<ExtArgs>;
            fields: Prisma.ProjectTechnologyFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ProjectTechnologyFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ProjectTechnologyFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                findFirst: {
                    args: Prisma.ProjectTechnologyFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ProjectTechnologyFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                findMany: {
                    args: Prisma.ProjectTechnologyFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>[];
                };
                create: {
                    args: Prisma.ProjectTechnologyCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                createMany: {
                    args: Prisma.ProjectTechnologyCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ProjectTechnologyCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>[];
                };
                delete: {
                    args: Prisma.ProjectTechnologyDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                update: {
                    args: Prisma.ProjectTechnologyUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                deleteMany: {
                    args: Prisma.ProjectTechnologyDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ProjectTechnologyUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ProjectTechnologyUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>[];
                };
                upsert: {
                    args: Prisma.ProjectTechnologyUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectTechnologyPayload>;
                };
                aggregate: {
                    args: Prisma.ProjectTechnologyAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateProjectTechnology>;
                };
                groupBy: {
                    args: Prisma.ProjectTechnologyGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectTechnologyGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ProjectTechnologyCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectTechnologyCountAggregateOutputType> | number;
                };
            };
        };
        ProjectEmployee: {
            payload: Prisma.$ProjectEmployeePayload<ExtArgs>;
            fields: Prisma.ProjectEmployeeFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ProjectEmployeeFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ProjectEmployeeFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                findFirst: {
                    args: Prisma.ProjectEmployeeFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ProjectEmployeeFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                findMany: {
                    args: Prisma.ProjectEmployeeFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>[];
                };
                create: {
                    args: Prisma.ProjectEmployeeCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                createMany: {
                    args: Prisma.ProjectEmployeeCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ProjectEmployeeCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>[];
                };
                delete: {
                    args: Prisma.ProjectEmployeeDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                update: {
                    args: Prisma.ProjectEmployeeUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                deleteMany: {
                    args: Prisma.ProjectEmployeeDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ProjectEmployeeUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ProjectEmployeeUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>[];
                };
                upsert: {
                    args: Prisma.ProjectEmployeeUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ProjectEmployeePayload>;
                };
                aggregate: {
                    args: Prisma.ProjectEmployeeAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateProjectEmployee>;
                };
                groupBy: {
                    args: Prisma.ProjectEmployeeGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectEmployeeGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ProjectEmployeeCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ProjectEmployeeCountAggregateOutputType> | number;
                };
            };
        };
        MetricDefinition: {
            payload: Prisma.$MetricDefinitionPayload<ExtArgs>;
            fields: Prisma.MetricDefinitionFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.MetricDefinitionFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.MetricDefinitionFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                findFirst: {
                    args: Prisma.MetricDefinitionFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.MetricDefinitionFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                findMany: {
                    args: Prisma.MetricDefinitionFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>[];
                };
                create: {
                    args: Prisma.MetricDefinitionCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                createMany: {
                    args: Prisma.MetricDefinitionCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.MetricDefinitionCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>[];
                };
                delete: {
                    args: Prisma.MetricDefinitionDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                update: {
                    args: Prisma.MetricDefinitionUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                deleteMany: {
                    args: Prisma.MetricDefinitionDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.MetricDefinitionUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.MetricDefinitionUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>[];
                };
                upsert: {
                    args: Prisma.MetricDefinitionUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricDefinitionPayload>;
                };
                aggregate: {
                    args: Prisma.MetricDefinitionAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateMetricDefinition>;
                };
                groupBy: {
                    args: Prisma.MetricDefinitionGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MetricDefinitionGroupByOutputType>[];
                };
                count: {
                    args: Prisma.MetricDefinitionCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MetricDefinitionCountAggregateOutputType> | number;
                };
            };
        };
        MetricValue: {
            payload: Prisma.$MetricValuePayload<ExtArgs>;
            fields: Prisma.MetricValueFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.MetricValueFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.MetricValueFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                findFirst: {
                    args: Prisma.MetricValueFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.MetricValueFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                findMany: {
                    args: Prisma.MetricValueFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>[];
                };
                create: {
                    args: Prisma.MetricValueCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                createMany: {
                    args: Prisma.MetricValueCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.MetricValueCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>[];
                };
                delete: {
                    args: Prisma.MetricValueDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                update: {
                    args: Prisma.MetricValueUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                deleteMany: {
                    args: Prisma.MetricValueDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.MetricValueUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.MetricValueUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>[];
                };
                upsert: {
                    args: Prisma.MetricValueUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MetricValuePayload>;
                };
                aggregate: {
                    args: Prisma.MetricValueAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateMetricValue>;
                };
                groupBy: {
                    args: Prisma.MetricValueGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MetricValueGroupByOutputType>[];
                };
                count: {
                    args: Prisma.MetricValueCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MetricValueCountAggregateOutputType> | number;
                };
            };
        };
    };
} & {
    other: {
        payload: any;
        operations: {
            $executeRaw: {
                args: [query: TemplateStringsArray | Sql, ...values: any[]];
                result: any;
            };
            $executeRawUnsafe: {
                args: [query: string, ...values: any[]];
                result: any;
            };
            $queryRaw: {
                args: [query: TemplateStringsArray | Sql, ...values: any[]];
                result: any;
            };
            $queryRawUnsafe: {
                args: [query: string, ...values: any[]];
                result: any;
            };
        };
    };
};
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const EmployeeScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly email: "email";
    readonly avatarUrl: "avatarUrl";
    readonly department: "department";
    readonly team: "team";
    readonly role: "role";
    readonly experienceYears: "experienceYears";
    readonly isAvailableForAssignment: "isAvailableForAssignment";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type EmployeeScalarFieldEnum = (typeof EmployeeScalarFieldEnum)[keyof typeof EmployeeScalarFieldEnum];
export declare const EmployeeSkillScalarFieldEnum: {
    readonly id: "id";
    readonly employeeId: "employeeId";
    readonly name: "name";
    readonly proficiency: "proficiency";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type EmployeeSkillScalarFieldEnum = (typeof EmployeeSkillScalarFieldEnum)[keyof typeof EmployeeSkillScalarFieldEnum];
export declare const BusinessCapabilityScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly slug: "slug";
    readonly description: "description";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type BusinessCapabilityScalarFieldEnum = (typeof BusinessCapabilityScalarFieldEnum)[keyof typeof BusinessCapabilityScalarFieldEnum];
export declare const ProjectScalarFieldEnum: {
    readonly id: "id";
    readonly code: "code";
    readonly name: "name";
    readonly description: "description";
    readonly status: "status";
    readonly priority: "priority";
    readonly projectType: "projectType";
    readonly startDate: "startDate";
    readonly targetDate: "targetDate";
    readonly actualDeliveryDate: "actualDeliveryDate";
    readonly predictedDeliveryDate: "predictedDeliveryDate";
    readonly completionPct: "completionPct";
    readonly healthScore: "healthScore";
    readonly businessCriticalityRating: "businessCriticalityRating";
    readonly projectManagerId: "projectManagerId";
    readonly businessCapabilityId: "businessCapabilityId";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type ProjectScalarFieldEnum = (typeof ProjectScalarFieldEnum)[keyof typeof ProjectScalarFieldEnum];
export declare const ProjectStatusHistoryScalarFieldEnum: {
    readonly id: "id";
    readonly projectId: "projectId";
    readonly status: "status";
    readonly note: "note";
    readonly changedAt: "changedAt";
    readonly changedById: "changedById";
};
export type ProjectStatusHistoryScalarFieldEnum = (typeof ProjectStatusHistoryScalarFieldEnum)[keyof typeof ProjectStatusHistoryScalarFieldEnum];
export declare const TechnologyScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly version: "version";
    readonly category: "category";
    readonly logoUrl: "logoUrl";
    readonly isModern: "isModern";
    readonly modernizationScore: "modernizationScore";
    readonly healthPct: "healthPct";
    readonly lifecycleState: "lifecycleState";
    readonly securityRating: "securityRating";
    readonly reliabilityScore: "reliabilityScore";
    readonly modernizationReadiness: "modernizationReadiness";
    readonly eolDate: "eolDate";
    readonly latestVersion: "latestVersion";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type TechnologyScalarFieldEnum = (typeof TechnologyScalarFieldEnum)[keyof typeof TechnologyScalarFieldEnum];
export declare const TechnologyRecommendationScalarFieldEnum: {
    readonly id: "id";
    readonly currentTechnologyId: "currentTechnologyId";
    readonly recommendedTechnologyId: "recommendedTechnologyId";
    readonly rationale: "rationale";
    readonly confidenceScore: "confidenceScore";
    readonly status: "status";
    readonly createdAt: "createdAt";
    readonly resolvedAt: "resolvedAt";
};
export type TechnologyRecommendationScalarFieldEnum = (typeof TechnologyRecommendationScalarFieldEnum)[keyof typeof TechnologyRecommendationScalarFieldEnum];
export declare const FeatureScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly slug: "slug";
    readonly description: "description";
    readonly docUrl: "docUrl";
    readonly reusabilityStatus: "reusabilityStatus";
    readonly projectId: "projectId";
    readonly ownerEmployeeId: "ownerEmployeeId";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type FeatureScalarFieldEnum = (typeof FeatureScalarFieldEnum)[keyof typeof FeatureScalarFieldEnum];
export declare const FeatureTechnologyScalarFieldEnum: {
    readonly featureId: "featureId";
    readonly technologyId: "technologyId";
    readonly createdAt: "createdAt";
};
export type FeatureTechnologyScalarFieldEnum = (typeof FeatureTechnologyScalarFieldEnum)[keyof typeof FeatureTechnologyScalarFieldEnum];
export declare const ProjectTechnologyScalarFieldEnum: {
    readonly projectId: "projectId";
    readonly technologyId: "technologyId";
    readonly createdAt: "createdAt";
};
export type ProjectTechnologyScalarFieldEnum = (typeof ProjectTechnologyScalarFieldEnum)[keyof typeof ProjectTechnologyScalarFieldEnum];
export declare const ProjectEmployeeScalarFieldEnum: {
    readonly projectId: "projectId";
    readonly employeeId: "employeeId";
    readonly assignedAt: "assignedAt";
    readonly unassignedAt: "unassignedAt";
    readonly roleOnProject: "roleOnProject";
};
export type ProjectEmployeeScalarFieldEnum = (typeof ProjectEmployeeScalarFieldEnum)[keyof typeof ProjectEmployeeScalarFieldEnum];
export declare const MetricDefinitionScalarFieldEnum: {
    readonly id: "id";
    readonly key: "key";
    readonly displayName: "displayName";
    readonly unit: "unit";
    readonly description: "description";
    readonly isActive: "isActive";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type MetricDefinitionScalarFieldEnum = (typeof MetricDefinitionScalarFieldEnum)[keyof typeof MetricDefinitionScalarFieldEnum];
export declare const MetricValueScalarFieldEnum: {
    readonly id: "id";
    readonly metricDefinitionId: "metricDefinitionId";
    readonly recordedAt: "recordedAt";
    readonly value: "value";
    readonly dimension: "dimension";
    readonly createdAt: "createdAt";
};
export type MetricValueScalarFieldEnum = (typeof MetricValueScalarFieldEnum)[keyof typeof MetricValueScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const NullableJsonNullValueInput: {
    readonly DbNull: runtime.DbNullClass;
    readonly JsonNull: runtime.JsonNullClass;
};
export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
export declare const JsonNullValueFilter: {
    readonly DbNull: runtime.DbNullClass;
    readonly JsonNull: runtime.JsonNullClass;
    readonly AnyNull: runtime.AnyNullClass;
};
export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];
export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>;
export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>;
export type EnumDepartmentFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Department'>;
export type ListEnumDepartmentFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Department[]'>;
export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>;
export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>;
export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>;
export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>;
export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>;
export type EnumProjectStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ProjectStatus'>;
export type ListEnumProjectStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ProjectStatus[]'>;
export type EnumPriorityFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Priority'>;
export type ListEnumPriorityFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Priority[]'>;
export type EnumProjectTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ProjectType'>;
export type ListEnumProjectTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ProjectType[]'>;
export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>;
export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>;
export type EnumTechCategoryFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'TechCategory'>;
export type ListEnumTechCategoryFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'TechCategory[]'>;
export type EnumTechLifecycleStateFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'TechLifecycleState'>;
export type ListEnumTechLifecycleStateFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'TechLifecycleState[]'>;
export type EnumModernizationReadinessFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ModernizationReadiness'>;
export type ListEnumModernizationReadinessFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ModernizationReadiness[]'>;
export type EnumRecommendationStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RecommendationStatus'>;
export type ListEnumRecommendationStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RecommendationStatus[]'>;
export type EnumFeatureReusabilityFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'FeatureReusability'>;
export type ListEnumFeatureReusabilityFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'FeatureReusability[]'>;
export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>;
export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>;
export type BatchPayload = {
    count: number;
};
export declare const defineExtension: runtime.Types.Extensions.ExtendsHook<"define", TypeMapCb, runtime.Types.Extensions.DefaultArgs>;
export type DefaultPrismaClient = PrismaClient;
export type ErrorFormat = 'pretty' | 'colorless' | 'minimal';
export interface PrismaClientBaseOptions {
    errorFormat?: ErrorFormat;
    log?: (LogLevel | LogDefinition)[];
    transactionOptions?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: TransactionIsolationLevel;
    };
    omit?: GlobalOmitConfig;
    comments?: runtime.SqlCommenterPlugin[];
    queryPlanCacheMaxSize?: number;
}
export interface PrismaClientOptionsWithAccelerateUrl extends PrismaClientBaseOptions {
    accelerateUrl: string;
    adapter?: never;
}
export interface PrismaClientOptionsWithAdapter extends PrismaClientBaseOptions {
    adapter: runtime.SqlDriverAdapterFactory;
    accelerateUrl?: never;
}
export type PrismaClientOptions = PrismaClientOptionsWithAccelerateUrl | PrismaClientOptionsWithAdapter;
export type GlobalOmitConfig = {
    employee?: Prisma.EmployeeOmit;
    employeeSkill?: Prisma.EmployeeSkillOmit;
    businessCapability?: Prisma.BusinessCapabilityOmit;
    project?: Prisma.ProjectOmit;
    projectStatusHistory?: Prisma.ProjectStatusHistoryOmit;
    technology?: Prisma.TechnologyOmit;
    technologyRecommendation?: Prisma.TechnologyRecommendationOmit;
    feature?: Prisma.FeatureOmit;
    featureTechnology?: Prisma.FeatureTechnologyOmit;
    projectTechnology?: Prisma.ProjectTechnologyOmit;
    projectEmployee?: Prisma.ProjectEmployeeOmit;
    metricDefinition?: Prisma.MetricDefinitionOmit;
    metricValue?: Prisma.MetricValueOmit;
};
export type LogLevel = 'info' | 'query' | 'warn' | 'error';
export type LogDefinition = {
    level: LogLevel;
    emit: 'stdout' | 'event';
};
export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;
export type GetLogType<T> = CheckIsLogLevel<T extends LogDefinition ? T['level'] : T>;
export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition> ? GetLogType<T[number]> : never;
export type QueryEvent = {
    timestamp: Date;
    query: string;
    params: string;
    duration: number;
    target: string;
};
export type LogEvent = {
    timestamp: Date;
    message: string;
    target: string;
};
export type PrismaAction = 'findUnique' | 'findUniqueOrThrow' | 'findMany' | 'findFirst' | 'findFirstOrThrow' | 'create' | 'createMany' | 'createManyAndReturn' | 'update' | 'updateMany' | 'updateManyAndReturn' | 'upsert' | 'delete' | 'deleteMany' | 'executeRaw' | 'queryRaw' | 'aggregate' | 'count' | 'runCommandRaw' | 'findRaw' | 'groupBy';
export type TransactionClient = Omit<DefaultPrismaClient, runtime.ITXClientDenyList>;
