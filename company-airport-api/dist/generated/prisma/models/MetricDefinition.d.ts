import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type MetricDefinitionModel = runtime.Types.Result.DefaultSelection<Prisma.$MetricDefinitionPayload>;
export type AggregateMetricDefinition = {
    _count: MetricDefinitionCountAggregateOutputType | null;
    _min: MetricDefinitionMinAggregateOutputType | null;
    _max: MetricDefinitionMaxAggregateOutputType | null;
};
export type MetricDefinitionMinAggregateOutputType = {
    id: string | null;
    key: string | null;
    displayName: string | null;
    unit: string | null;
    description: string | null;
    isActive: boolean | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type MetricDefinitionMaxAggregateOutputType = {
    id: string | null;
    key: string | null;
    displayName: string | null;
    unit: string | null;
    description: string | null;
    isActive: boolean | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type MetricDefinitionCountAggregateOutputType = {
    id: number;
    key: number;
    displayName: number;
    unit: number;
    description: number;
    isActive: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type MetricDefinitionMinAggregateInputType = {
    id?: true;
    key?: true;
    displayName?: true;
    unit?: true;
    description?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type MetricDefinitionMaxAggregateInputType = {
    id?: true;
    key?: true;
    displayName?: true;
    unit?: true;
    description?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type MetricDefinitionCountAggregateInputType = {
    id?: true;
    key?: true;
    displayName?: true;
    unit?: true;
    description?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type MetricDefinitionAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricDefinitionWhereInput;
    orderBy?: Prisma.MetricDefinitionOrderByWithRelationInput | Prisma.MetricDefinitionOrderByWithRelationInput[];
    cursor?: Prisma.MetricDefinitionWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | MetricDefinitionCountAggregateInputType;
    _min?: MetricDefinitionMinAggregateInputType;
    _max?: MetricDefinitionMaxAggregateInputType;
};
export type GetMetricDefinitionAggregateType<T extends MetricDefinitionAggregateArgs> = {
    [P in keyof T & keyof AggregateMetricDefinition]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateMetricDefinition[P]> : Prisma.GetScalarType<T[P], AggregateMetricDefinition[P]>;
};
export type MetricDefinitionGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricDefinitionWhereInput;
    orderBy?: Prisma.MetricDefinitionOrderByWithAggregationInput | Prisma.MetricDefinitionOrderByWithAggregationInput[];
    by: Prisma.MetricDefinitionScalarFieldEnum[] | Prisma.MetricDefinitionScalarFieldEnum;
    having?: Prisma.MetricDefinitionScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: MetricDefinitionCountAggregateInputType | true;
    _min?: MetricDefinitionMinAggregateInputType;
    _max?: MetricDefinitionMaxAggregateInputType;
};
export type MetricDefinitionGroupByOutputType = {
    id: string;
    key: string;
    displayName: string;
    unit: string | null;
    description: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count: MetricDefinitionCountAggregateOutputType | null;
    _min: MetricDefinitionMinAggregateOutputType | null;
    _max: MetricDefinitionMaxAggregateOutputType | null;
};
export type GetMetricDefinitionGroupByPayload<T extends MetricDefinitionGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<MetricDefinitionGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof MetricDefinitionGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], MetricDefinitionGroupByOutputType[P]> : Prisma.GetScalarType<T[P], MetricDefinitionGroupByOutputType[P]>;
}>>;
export type MetricDefinitionWhereInput = {
    AND?: Prisma.MetricDefinitionWhereInput | Prisma.MetricDefinitionWhereInput[];
    OR?: Prisma.MetricDefinitionWhereInput[];
    NOT?: Prisma.MetricDefinitionWhereInput | Prisma.MetricDefinitionWhereInput[];
    id?: Prisma.StringFilter<"MetricDefinition"> | string;
    key?: Prisma.StringFilter<"MetricDefinition"> | string;
    displayName?: Prisma.StringFilter<"MetricDefinition"> | string;
    unit?: Prisma.StringNullableFilter<"MetricDefinition"> | string | null;
    description?: Prisma.StringNullableFilter<"MetricDefinition"> | string | null;
    isActive?: Prisma.BoolFilter<"MetricDefinition"> | boolean;
    createdAt?: Prisma.DateTimeFilter<"MetricDefinition"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"MetricDefinition"> | Date | string;
    values?: Prisma.MetricValueListRelationFilter;
};
export type MetricDefinitionOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    key?: Prisma.SortOrder;
    displayName?: Prisma.SortOrder;
    unit?: Prisma.SortOrderInput | Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    values?: Prisma.MetricValueOrderByRelationAggregateInput;
};
export type MetricDefinitionWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    key?: string;
    AND?: Prisma.MetricDefinitionWhereInput | Prisma.MetricDefinitionWhereInput[];
    OR?: Prisma.MetricDefinitionWhereInput[];
    NOT?: Prisma.MetricDefinitionWhereInput | Prisma.MetricDefinitionWhereInput[];
    displayName?: Prisma.StringFilter<"MetricDefinition"> | string;
    unit?: Prisma.StringNullableFilter<"MetricDefinition"> | string | null;
    description?: Prisma.StringNullableFilter<"MetricDefinition"> | string | null;
    isActive?: Prisma.BoolFilter<"MetricDefinition"> | boolean;
    createdAt?: Prisma.DateTimeFilter<"MetricDefinition"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"MetricDefinition"> | Date | string;
    values?: Prisma.MetricValueListRelationFilter;
}, "id" | "key">;
export type MetricDefinitionOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    key?: Prisma.SortOrder;
    displayName?: Prisma.SortOrder;
    unit?: Prisma.SortOrderInput | Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.MetricDefinitionCountOrderByAggregateInput;
    _max?: Prisma.MetricDefinitionMaxOrderByAggregateInput;
    _min?: Prisma.MetricDefinitionMinOrderByAggregateInput;
};
export type MetricDefinitionScalarWhereWithAggregatesInput = {
    AND?: Prisma.MetricDefinitionScalarWhereWithAggregatesInput | Prisma.MetricDefinitionScalarWhereWithAggregatesInput[];
    OR?: Prisma.MetricDefinitionScalarWhereWithAggregatesInput[];
    NOT?: Prisma.MetricDefinitionScalarWhereWithAggregatesInput | Prisma.MetricDefinitionScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"MetricDefinition"> | string;
    key?: Prisma.StringWithAggregatesFilter<"MetricDefinition"> | string;
    displayName?: Prisma.StringWithAggregatesFilter<"MetricDefinition"> | string;
    unit?: Prisma.StringNullableWithAggregatesFilter<"MetricDefinition"> | string | null;
    description?: Prisma.StringNullableWithAggregatesFilter<"MetricDefinition"> | string | null;
    isActive?: Prisma.BoolWithAggregatesFilter<"MetricDefinition"> | boolean;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"MetricDefinition"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"MetricDefinition"> | Date | string;
};
export type MetricDefinitionCreateInput = {
    id?: string;
    key: string;
    displayName: string;
    unit?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    values?: Prisma.MetricValueCreateNestedManyWithoutMetricDefinitionInput;
};
export type MetricDefinitionUncheckedCreateInput = {
    id?: string;
    key: string;
    displayName: string;
    unit?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    values?: Prisma.MetricValueUncheckedCreateNestedManyWithoutMetricDefinitionInput;
};
export type MetricDefinitionUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    values?: Prisma.MetricValueUpdateManyWithoutMetricDefinitionNestedInput;
};
export type MetricDefinitionUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    values?: Prisma.MetricValueUncheckedUpdateManyWithoutMetricDefinitionNestedInput;
};
export type MetricDefinitionCreateManyInput = {
    id?: string;
    key: string;
    displayName: string;
    unit?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type MetricDefinitionUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricDefinitionUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricDefinitionCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    key?: Prisma.SortOrder;
    displayName?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type MetricDefinitionMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    key?: Prisma.SortOrder;
    displayName?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type MetricDefinitionMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    key?: Prisma.SortOrder;
    displayName?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type MetricDefinitionScalarRelationFilter = {
    is?: Prisma.MetricDefinitionWhereInput;
    isNot?: Prisma.MetricDefinitionWhereInput;
};
export type MetricDefinitionCreateNestedOneWithoutValuesInput = {
    create?: Prisma.XOR<Prisma.MetricDefinitionCreateWithoutValuesInput, Prisma.MetricDefinitionUncheckedCreateWithoutValuesInput>;
    connectOrCreate?: Prisma.MetricDefinitionCreateOrConnectWithoutValuesInput;
    connect?: Prisma.MetricDefinitionWhereUniqueInput;
};
export type MetricDefinitionUpdateOneRequiredWithoutValuesNestedInput = {
    create?: Prisma.XOR<Prisma.MetricDefinitionCreateWithoutValuesInput, Prisma.MetricDefinitionUncheckedCreateWithoutValuesInput>;
    connectOrCreate?: Prisma.MetricDefinitionCreateOrConnectWithoutValuesInput;
    upsert?: Prisma.MetricDefinitionUpsertWithoutValuesInput;
    connect?: Prisma.MetricDefinitionWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.MetricDefinitionUpdateToOneWithWhereWithoutValuesInput, Prisma.MetricDefinitionUpdateWithoutValuesInput>, Prisma.MetricDefinitionUncheckedUpdateWithoutValuesInput>;
};
export type MetricDefinitionCreateWithoutValuesInput = {
    id?: string;
    key: string;
    displayName: string;
    unit?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type MetricDefinitionUncheckedCreateWithoutValuesInput = {
    id?: string;
    key: string;
    displayName: string;
    unit?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type MetricDefinitionCreateOrConnectWithoutValuesInput = {
    where: Prisma.MetricDefinitionWhereUniqueInput;
    create: Prisma.XOR<Prisma.MetricDefinitionCreateWithoutValuesInput, Prisma.MetricDefinitionUncheckedCreateWithoutValuesInput>;
};
export type MetricDefinitionUpsertWithoutValuesInput = {
    update: Prisma.XOR<Prisma.MetricDefinitionUpdateWithoutValuesInput, Prisma.MetricDefinitionUncheckedUpdateWithoutValuesInput>;
    create: Prisma.XOR<Prisma.MetricDefinitionCreateWithoutValuesInput, Prisma.MetricDefinitionUncheckedCreateWithoutValuesInput>;
    where?: Prisma.MetricDefinitionWhereInput;
};
export type MetricDefinitionUpdateToOneWithWhereWithoutValuesInput = {
    where?: Prisma.MetricDefinitionWhereInput;
    data: Prisma.XOR<Prisma.MetricDefinitionUpdateWithoutValuesInput, Prisma.MetricDefinitionUncheckedUpdateWithoutValuesInput>;
};
export type MetricDefinitionUpdateWithoutValuesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricDefinitionUncheckedUpdateWithoutValuesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    key?: Prisma.StringFieldUpdateOperationsInput | string;
    displayName?: Prisma.StringFieldUpdateOperationsInput | string;
    unit?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricDefinitionCountOutputType = {
    values: number;
};
export type MetricDefinitionCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    values?: boolean | MetricDefinitionCountOutputTypeCountValuesArgs;
};
export type MetricDefinitionCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionCountOutputTypeSelect<ExtArgs> | null;
};
export type MetricDefinitionCountOutputTypeCountValuesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricValueWhereInput;
};
export type MetricDefinitionSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    key?: boolean;
    displayName?: boolean;
    unit?: boolean;
    description?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    values?: boolean | Prisma.MetricDefinition$valuesArgs<ExtArgs>;
    _count?: boolean | Prisma.MetricDefinitionCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["metricDefinition"]>;
export type MetricDefinitionSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    key?: boolean;
    displayName?: boolean;
    unit?: boolean;
    description?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["metricDefinition"]>;
export type MetricDefinitionSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    key?: boolean;
    displayName?: boolean;
    unit?: boolean;
    description?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["metricDefinition"]>;
export type MetricDefinitionSelectScalar = {
    id?: boolean;
    key?: boolean;
    displayName?: boolean;
    unit?: boolean;
    description?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type MetricDefinitionOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "key" | "displayName" | "unit" | "description" | "isActive" | "createdAt" | "updatedAt", ExtArgs["result"]["metricDefinition"]>;
export type MetricDefinitionInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    values?: boolean | Prisma.MetricDefinition$valuesArgs<ExtArgs>;
    _count?: boolean | Prisma.MetricDefinitionCountOutputTypeDefaultArgs<ExtArgs>;
};
export type MetricDefinitionIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type MetricDefinitionIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $MetricDefinitionPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "MetricDefinition";
    objects: {
        values: Prisma.$MetricValuePayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        key: string;
        displayName: string;
        unit: string | null;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["metricDefinition"]>;
    composites: {};
};
export type MetricDefinitionGetPayload<S extends boolean | null | undefined | MetricDefinitionDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload, S>;
export type MetricDefinitionCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<MetricDefinitionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: MetricDefinitionCountAggregateInputType | true;
};
export interface MetricDefinitionDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['MetricDefinition'];
        meta: {
            name: 'MetricDefinition';
        };
    };
    findUnique<T extends MetricDefinitionFindUniqueArgs>(args: Prisma.SelectSubset<T, MetricDefinitionFindUniqueArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends MetricDefinitionFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, MetricDefinitionFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends MetricDefinitionFindFirstArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionFindFirstArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends MetricDefinitionFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends MetricDefinitionFindManyArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends MetricDefinitionCreateArgs>(args: Prisma.SelectSubset<T, MetricDefinitionCreateArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends MetricDefinitionCreateManyArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends MetricDefinitionCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends MetricDefinitionDeleteArgs>(args: Prisma.SelectSubset<T, MetricDefinitionDeleteArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends MetricDefinitionUpdateArgs>(args: Prisma.SelectSubset<T, MetricDefinitionUpdateArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends MetricDefinitionDeleteManyArgs>(args?: Prisma.SelectSubset<T, MetricDefinitionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends MetricDefinitionUpdateManyArgs>(args: Prisma.SelectSubset<T, MetricDefinitionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends MetricDefinitionUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, MetricDefinitionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends MetricDefinitionUpsertArgs>(args: Prisma.SelectSubset<T, MetricDefinitionUpsertArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends MetricDefinitionCountArgs>(args?: Prisma.Subset<T, MetricDefinitionCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], MetricDefinitionCountAggregateOutputType> : number>;
    aggregate<T extends MetricDefinitionAggregateArgs>(args: Prisma.Subset<T, MetricDefinitionAggregateArgs>): Prisma.PrismaPromise<GetMetricDefinitionAggregateType<T>>;
    groupBy<T extends MetricDefinitionGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: MetricDefinitionGroupByArgs['orderBy'];
    } : {
        orderBy?: MetricDefinitionGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, MetricDefinitionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMetricDefinitionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: MetricDefinitionFieldRefs;
}
export interface Prisma__MetricDefinitionClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    values<T extends Prisma.MetricDefinition$valuesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.MetricDefinition$valuesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface MetricDefinitionFieldRefs {
    readonly id: Prisma.FieldRef<"MetricDefinition", 'String'>;
    readonly key: Prisma.FieldRef<"MetricDefinition", 'String'>;
    readonly displayName: Prisma.FieldRef<"MetricDefinition", 'String'>;
    readonly unit: Prisma.FieldRef<"MetricDefinition", 'String'>;
    readonly description: Prisma.FieldRef<"MetricDefinition", 'String'>;
    readonly isActive: Prisma.FieldRef<"MetricDefinition", 'Boolean'>;
    readonly createdAt: Prisma.FieldRef<"MetricDefinition", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"MetricDefinition", 'DateTime'>;
}
export type MetricDefinitionFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where: Prisma.MetricDefinitionWhereUniqueInput;
};
export type MetricDefinitionFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where: Prisma.MetricDefinitionWhereUniqueInput;
};
export type MetricDefinitionFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where?: Prisma.MetricDefinitionWhereInput;
    orderBy?: Prisma.MetricDefinitionOrderByWithRelationInput | Prisma.MetricDefinitionOrderByWithRelationInput[];
    cursor?: Prisma.MetricDefinitionWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MetricDefinitionScalarFieldEnum | Prisma.MetricDefinitionScalarFieldEnum[];
};
export type MetricDefinitionFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where?: Prisma.MetricDefinitionWhereInput;
    orderBy?: Prisma.MetricDefinitionOrderByWithRelationInput | Prisma.MetricDefinitionOrderByWithRelationInput[];
    cursor?: Prisma.MetricDefinitionWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MetricDefinitionScalarFieldEnum | Prisma.MetricDefinitionScalarFieldEnum[];
};
export type MetricDefinitionFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where?: Prisma.MetricDefinitionWhereInput;
    orderBy?: Prisma.MetricDefinitionOrderByWithRelationInput | Prisma.MetricDefinitionOrderByWithRelationInput[];
    cursor?: Prisma.MetricDefinitionWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MetricDefinitionScalarFieldEnum | Prisma.MetricDefinitionScalarFieldEnum[];
};
export type MetricDefinitionCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricDefinitionCreateInput, Prisma.MetricDefinitionUncheckedCreateInput>;
};
export type MetricDefinitionCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.MetricDefinitionCreateManyInput | Prisma.MetricDefinitionCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MetricDefinitionCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    data: Prisma.MetricDefinitionCreateManyInput | Prisma.MetricDefinitionCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MetricDefinitionUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricDefinitionUpdateInput, Prisma.MetricDefinitionUncheckedUpdateInput>;
    where: Prisma.MetricDefinitionWhereUniqueInput;
};
export type MetricDefinitionUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.MetricDefinitionUpdateManyMutationInput, Prisma.MetricDefinitionUncheckedUpdateManyInput>;
    where?: Prisma.MetricDefinitionWhereInput;
    limit?: number;
};
export type MetricDefinitionUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricDefinitionUpdateManyMutationInput, Prisma.MetricDefinitionUncheckedUpdateManyInput>;
    where?: Prisma.MetricDefinitionWhereInput;
    limit?: number;
};
export type MetricDefinitionUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where: Prisma.MetricDefinitionWhereUniqueInput;
    create: Prisma.XOR<Prisma.MetricDefinitionCreateInput, Prisma.MetricDefinitionUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.MetricDefinitionUpdateInput, Prisma.MetricDefinitionUncheckedUpdateInput>;
};
export type MetricDefinitionDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
    where: Prisma.MetricDefinitionWhereUniqueInput;
};
export type MetricDefinitionDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricDefinitionWhereInput;
    limit?: number;
};
export type MetricDefinition$valuesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    where?: Prisma.MetricValueWhereInput;
    orderBy?: Prisma.MetricValueOrderByWithRelationInput | Prisma.MetricValueOrderByWithRelationInput[];
    cursor?: Prisma.MetricValueWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MetricValueScalarFieldEnum | Prisma.MetricValueScalarFieldEnum[];
};
export type MetricDefinitionDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricDefinitionSelect<ExtArgs> | null;
    omit?: Prisma.MetricDefinitionOmit<ExtArgs> | null;
    include?: Prisma.MetricDefinitionInclude<ExtArgs> | null;
};
