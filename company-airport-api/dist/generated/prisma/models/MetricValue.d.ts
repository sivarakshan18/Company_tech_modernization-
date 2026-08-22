import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type MetricValueModel = runtime.Types.Result.DefaultSelection<Prisma.$MetricValuePayload>;
export type AggregateMetricValue = {
    _count: MetricValueCountAggregateOutputType | null;
    _avg: MetricValueAvgAggregateOutputType | null;
    _sum: MetricValueSumAggregateOutputType | null;
    _min: MetricValueMinAggregateOutputType | null;
    _max: MetricValueMaxAggregateOutputType | null;
};
export type MetricValueAvgAggregateOutputType = {
    value: number | null;
};
export type MetricValueSumAggregateOutputType = {
    value: number | null;
};
export type MetricValueMinAggregateOutputType = {
    id: string | null;
    metricDefinitionId: string | null;
    recordedAt: Date | null;
    value: number | null;
    createdAt: Date | null;
};
export type MetricValueMaxAggregateOutputType = {
    id: string | null;
    metricDefinitionId: string | null;
    recordedAt: Date | null;
    value: number | null;
    createdAt: Date | null;
};
export type MetricValueCountAggregateOutputType = {
    id: number;
    metricDefinitionId: number;
    recordedAt: number;
    value: number;
    dimension: number;
    createdAt: number;
    _all: number;
};
export type MetricValueAvgAggregateInputType = {
    value?: true;
};
export type MetricValueSumAggregateInputType = {
    value?: true;
};
export type MetricValueMinAggregateInputType = {
    id?: true;
    metricDefinitionId?: true;
    recordedAt?: true;
    value?: true;
    createdAt?: true;
};
export type MetricValueMaxAggregateInputType = {
    id?: true;
    metricDefinitionId?: true;
    recordedAt?: true;
    value?: true;
    createdAt?: true;
};
export type MetricValueCountAggregateInputType = {
    id?: true;
    metricDefinitionId?: true;
    recordedAt?: true;
    value?: true;
    dimension?: true;
    createdAt?: true;
    _all?: true;
};
export type MetricValueAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricValueWhereInput;
    orderBy?: Prisma.MetricValueOrderByWithRelationInput | Prisma.MetricValueOrderByWithRelationInput[];
    cursor?: Prisma.MetricValueWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | MetricValueCountAggregateInputType;
    _avg?: MetricValueAvgAggregateInputType;
    _sum?: MetricValueSumAggregateInputType;
    _min?: MetricValueMinAggregateInputType;
    _max?: MetricValueMaxAggregateInputType;
};
export type GetMetricValueAggregateType<T extends MetricValueAggregateArgs> = {
    [P in keyof T & keyof AggregateMetricValue]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateMetricValue[P]> : Prisma.GetScalarType<T[P], AggregateMetricValue[P]>;
};
export type MetricValueGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricValueWhereInput;
    orderBy?: Prisma.MetricValueOrderByWithAggregationInput | Prisma.MetricValueOrderByWithAggregationInput[];
    by: Prisma.MetricValueScalarFieldEnum[] | Prisma.MetricValueScalarFieldEnum;
    having?: Prisma.MetricValueScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: MetricValueCountAggregateInputType | true;
    _avg?: MetricValueAvgAggregateInputType;
    _sum?: MetricValueSumAggregateInputType;
    _min?: MetricValueMinAggregateInputType;
    _max?: MetricValueMaxAggregateInputType;
};
export type MetricValueGroupByOutputType = {
    id: string;
    metricDefinitionId: string;
    recordedAt: Date;
    value: number;
    dimension: runtime.JsonValue | null;
    createdAt: Date;
    _count: MetricValueCountAggregateOutputType | null;
    _avg: MetricValueAvgAggregateOutputType | null;
    _sum: MetricValueSumAggregateOutputType | null;
    _min: MetricValueMinAggregateOutputType | null;
    _max: MetricValueMaxAggregateOutputType | null;
};
export type GetMetricValueGroupByPayload<T extends MetricValueGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<MetricValueGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof MetricValueGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], MetricValueGroupByOutputType[P]> : Prisma.GetScalarType<T[P], MetricValueGroupByOutputType[P]>;
}>>;
export type MetricValueWhereInput = {
    AND?: Prisma.MetricValueWhereInput | Prisma.MetricValueWhereInput[];
    OR?: Prisma.MetricValueWhereInput[];
    NOT?: Prisma.MetricValueWhereInput | Prisma.MetricValueWhereInput[];
    id?: Prisma.StringFilter<"MetricValue"> | string;
    metricDefinitionId?: Prisma.StringFilter<"MetricValue"> | string;
    recordedAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
    value?: Prisma.FloatFilter<"MetricValue"> | number;
    dimension?: Prisma.JsonNullableFilter<"MetricValue">;
    createdAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
    metricDefinition?: Prisma.XOR<Prisma.MetricDefinitionScalarRelationFilter, Prisma.MetricDefinitionWhereInput>;
};
export type MetricValueOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    metricDefinitionId?: Prisma.SortOrder;
    recordedAt?: Prisma.SortOrder;
    value?: Prisma.SortOrder;
    dimension?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    metricDefinition?: Prisma.MetricDefinitionOrderByWithRelationInput;
};
export type MetricValueWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.MetricValueWhereInput | Prisma.MetricValueWhereInput[];
    OR?: Prisma.MetricValueWhereInput[];
    NOT?: Prisma.MetricValueWhereInput | Prisma.MetricValueWhereInput[];
    metricDefinitionId?: Prisma.StringFilter<"MetricValue"> | string;
    recordedAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
    value?: Prisma.FloatFilter<"MetricValue"> | number;
    dimension?: Prisma.JsonNullableFilter<"MetricValue">;
    createdAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
    metricDefinition?: Prisma.XOR<Prisma.MetricDefinitionScalarRelationFilter, Prisma.MetricDefinitionWhereInput>;
}, "id">;
export type MetricValueOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    metricDefinitionId?: Prisma.SortOrder;
    recordedAt?: Prisma.SortOrder;
    value?: Prisma.SortOrder;
    dimension?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.MetricValueCountOrderByAggregateInput;
    _avg?: Prisma.MetricValueAvgOrderByAggregateInput;
    _max?: Prisma.MetricValueMaxOrderByAggregateInput;
    _min?: Prisma.MetricValueMinOrderByAggregateInput;
    _sum?: Prisma.MetricValueSumOrderByAggregateInput;
};
export type MetricValueScalarWhereWithAggregatesInput = {
    AND?: Prisma.MetricValueScalarWhereWithAggregatesInput | Prisma.MetricValueScalarWhereWithAggregatesInput[];
    OR?: Prisma.MetricValueScalarWhereWithAggregatesInput[];
    NOT?: Prisma.MetricValueScalarWhereWithAggregatesInput | Prisma.MetricValueScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"MetricValue"> | string;
    metricDefinitionId?: Prisma.StringWithAggregatesFilter<"MetricValue"> | string;
    recordedAt?: Prisma.DateTimeWithAggregatesFilter<"MetricValue"> | Date | string;
    value?: Prisma.FloatWithAggregatesFilter<"MetricValue"> | number;
    dimension?: Prisma.JsonNullableWithAggregatesFilter<"MetricValue">;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"MetricValue"> | Date | string;
};
export type MetricValueCreateInput = {
    id?: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
    metricDefinition: Prisma.MetricDefinitionCreateNestedOneWithoutValuesInput;
};
export type MetricValueUncheckedCreateInput = {
    id?: string;
    metricDefinitionId: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type MetricValueUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    metricDefinition?: Prisma.MetricDefinitionUpdateOneRequiredWithoutValuesNestedInput;
};
export type MetricValueUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    metricDefinitionId?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueCreateManyInput = {
    id?: string;
    metricDefinitionId: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type MetricValueUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    metricDefinitionId?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueListRelationFilter = {
    every?: Prisma.MetricValueWhereInput;
    some?: Prisma.MetricValueWhereInput;
    none?: Prisma.MetricValueWhereInput;
};
export type MetricValueOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type MetricValueCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    metricDefinitionId?: Prisma.SortOrder;
    recordedAt?: Prisma.SortOrder;
    value?: Prisma.SortOrder;
    dimension?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type MetricValueAvgOrderByAggregateInput = {
    value?: Prisma.SortOrder;
};
export type MetricValueMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    metricDefinitionId?: Prisma.SortOrder;
    recordedAt?: Prisma.SortOrder;
    value?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type MetricValueMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    metricDefinitionId?: Prisma.SortOrder;
    recordedAt?: Prisma.SortOrder;
    value?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type MetricValueSumOrderByAggregateInput = {
    value?: Prisma.SortOrder;
};
export type MetricValueCreateNestedManyWithoutMetricDefinitionInput = {
    create?: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput> | Prisma.MetricValueCreateWithoutMetricDefinitionInput[] | Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput[];
    connectOrCreate?: Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput | Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput[];
    createMany?: Prisma.MetricValueCreateManyMetricDefinitionInputEnvelope;
    connect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
};
export type MetricValueUncheckedCreateNestedManyWithoutMetricDefinitionInput = {
    create?: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput> | Prisma.MetricValueCreateWithoutMetricDefinitionInput[] | Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput[];
    connectOrCreate?: Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput | Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput[];
    createMany?: Prisma.MetricValueCreateManyMetricDefinitionInputEnvelope;
    connect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
};
export type MetricValueUpdateManyWithoutMetricDefinitionNestedInput = {
    create?: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput> | Prisma.MetricValueCreateWithoutMetricDefinitionInput[] | Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput[];
    connectOrCreate?: Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput | Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput[];
    upsert?: Prisma.MetricValueUpsertWithWhereUniqueWithoutMetricDefinitionInput | Prisma.MetricValueUpsertWithWhereUniqueWithoutMetricDefinitionInput[];
    createMany?: Prisma.MetricValueCreateManyMetricDefinitionInputEnvelope;
    set?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    disconnect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    delete?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    connect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    update?: Prisma.MetricValueUpdateWithWhereUniqueWithoutMetricDefinitionInput | Prisma.MetricValueUpdateWithWhereUniqueWithoutMetricDefinitionInput[];
    updateMany?: Prisma.MetricValueUpdateManyWithWhereWithoutMetricDefinitionInput | Prisma.MetricValueUpdateManyWithWhereWithoutMetricDefinitionInput[];
    deleteMany?: Prisma.MetricValueScalarWhereInput | Prisma.MetricValueScalarWhereInput[];
};
export type MetricValueUncheckedUpdateManyWithoutMetricDefinitionNestedInput = {
    create?: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput> | Prisma.MetricValueCreateWithoutMetricDefinitionInput[] | Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput[];
    connectOrCreate?: Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput | Prisma.MetricValueCreateOrConnectWithoutMetricDefinitionInput[];
    upsert?: Prisma.MetricValueUpsertWithWhereUniqueWithoutMetricDefinitionInput | Prisma.MetricValueUpsertWithWhereUniqueWithoutMetricDefinitionInput[];
    createMany?: Prisma.MetricValueCreateManyMetricDefinitionInputEnvelope;
    set?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    disconnect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    delete?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    connect?: Prisma.MetricValueWhereUniqueInput | Prisma.MetricValueWhereUniqueInput[];
    update?: Prisma.MetricValueUpdateWithWhereUniqueWithoutMetricDefinitionInput | Prisma.MetricValueUpdateWithWhereUniqueWithoutMetricDefinitionInput[];
    updateMany?: Prisma.MetricValueUpdateManyWithWhereWithoutMetricDefinitionInput | Prisma.MetricValueUpdateManyWithWhereWithoutMetricDefinitionInput[];
    deleteMany?: Prisma.MetricValueScalarWhereInput | Prisma.MetricValueScalarWhereInput[];
};
export type MetricValueCreateWithoutMetricDefinitionInput = {
    id?: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type MetricValueUncheckedCreateWithoutMetricDefinitionInput = {
    id?: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type MetricValueCreateOrConnectWithoutMetricDefinitionInput = {
    where: Prisma.MetricValueWhereUniqueInput;
    create: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput>;
};
export type MetricValueCreateManyMetricDefinitionInputEnvelope = {
    data: Prisma.MetricValueCreateManyMetricDefinitionInput | Prisma.MetricValueCreateManyMetricDefinitionInput[];
    skipDuplicates?: boolean;
};
export type MetricValueUpsertWithWhereUniqueWithoutMetricDefinitionInput = {
    where: Prisma.MetricValueWhereUniqueInput;
    update: Prisma.XOR<Prisma.MetricValueUpdateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedUpdateWithoutMetricDefinitionInput>;
    create: Prisma.XOR<Prisma.MetricValueCreateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedCreateWithoutMetricDefinitionInput>;
};
export type MetricValueUpdateWithWhereUniqueWithoutMetricDefinitionInput = {
    where: Prisma.MetricValueWhereUniqueInput;
    data: Prisma.XOR<Prisma.MetricValueUpdateWithoutMetricDefinitionInput, Prisma.MetricValueUncheckedUpdateWithoutMetricDefinitionInput>;
};
export type MetricValueUpdateManyWithWhereWithoutMetricDefinitionInput = {
    where: Prisma.MetricValueScalarWhereInput;
    data: Prisma.XOR<Prisma.MetricValueUpdateManyMutationInput, Prisma.MetricValueUncheckedUpdateManyWithoutMetricDefinitionInput>;
};
export type MetricValueScalarWhereInput = {
    AND?: Prisma.MetricValueScalarWhereInput | Prisma.MetricValueScalarWhereInput[];
    OR?: Prisma.MetricValueScalarWhereInput[];
    NOT?: Prisma.MetricValueScalarWhereInput | Prisma.MetricValueScalarWhereInput[];
    id?: Prisma.StringFilter<"MetricValue"> | string;
    metricDefinitionId?: Prisma.StringFilter<"MetricValue"> | string;
    recordedAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
    value?: Prisma.FloatFilter<"MetricValue"> | number;
    dimension?: Prisma.JsonNullableFilter<"MetricValue">;
    createdAt?: Prisma.DateTimeFilter<"MetricValue"> | Date | string;
};
export type MetricValueCreateManyMetricDefinitionInput = {
    id?: string;
    recordedAt: Date | string;
    value: number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type MetricValueUpdateWithoutMetricDefinitionInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueUncheckedUpdateWithoutMetricDefinitionInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueUncheckedUpdateManyWithoutMetricDefinitionInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recordedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    value?: Prisma.FloatFieldUpdateOperationsInput | number;
    dimension?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type MetricValueSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    metricDefinitionId?: boolean;
    recordedAt?: boolean;
    value?: boolean;
    dimension?: boolean;
    createdAt?: boolean;
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["metricValue"]>;
export type MetricValueSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    metricDefinitionId?: boolean;
    recordedAt?: boolean;
    value?: boolean;
    dimension?: boolean;
    createdAt?: boolean;
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["metricValue"]>;
export type MetricValueSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    metricDefinitionId?: boolean;
    recordedAt?: boolean;
    value?: boolean;
    dimension?: boolean;
    createdAt?: boolean;
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["metricValue"]>;
export type MetricValueSelectScalar = {
    id?: boolean;
    metricDefinitionId?: boolean;
    recordedAt?: boolean;
    value?: boolean;
    dimension?: boolean;
    createdAt?: boolean;
};
export type MetricValueOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "metricDefinitionId" | "recordedAt" | "value" | "dimension" | "createdAt", ExtArgs["result"]["metricValue"]>;
export type MetricValueInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
};
export type MetricValueIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
};
export type MetricValueIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    metricDefinition?: boolean | Prisma.MetricDefinitionDefaultArgs<ExtArgs>;
};
export type $MetricValuePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "MetricValue";
    objects: {
        metricDefinition: Prisma.$MetricDefinitionPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        metricDefinitionId: string;
        recordedAt: Date;
        value: number;
        dimension: runtime.JsonValue | null;
        createdAt: Date;
    }, ExtArgs["result"]["metricValue"]>;
    composites: {};
};
export type MetricValueGetPayload<S extends boolean | null | undefined | MetricValueDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$MetricValuePayload, S>;
export type MetricValueCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<MetricValueFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: MetricValueCountAggregateInputType | true;
};
export interface MetricValueDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['MetricValue'];
        meta: {
            name: 'MetricValue';
        };
    };
    findUnique<T extends MetricValueFindUniqueArgs>(args: Prisma.SelectSubset<T, MetricValueFindUniqueArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends MetricValueFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, MetricValueFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends MetricValueFindFirstArgs>(args?: Prisma.SelectSubset<T, MetricValueFindFirstArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends MetricValueFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, MetricValueFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends MetricValueFindManyArgs>(args?: Prisma.SelectSubset<T, MetricValueFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends MetricValueCreateArgs>(args: Prisma.SelectSubset<T, MetricValueCreateArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends MetricValueCreateManyArgs>(args?: Prisma.SelectSubset<T, MetricValueCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends MetricValueCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, MetricValueCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends MetricValueDeleteArgs>(args: Prisma.SelectSubset<T, MetricValueDeleteArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends MetricValueUpdateArgs>(args: Prisma.SelectSubset<T, MetricValueUpdateArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends MetricValueDeleteManyArgs>(args?: Prisma.SelectSubset<T, MetricValueDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends MetricValueUpdateManyArgs>(args: Prisma.SelectSubset<T, MetricValueUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends MetricValueUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, MetricValueUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends MetricValueUpsertArgs>(args: Prisma.SelectSubset<T, MetricValueUpsertArgs<ExtArgs>>): Prisma.Prisma__MetricValueClient<runtime.Types.Result.GetResult<Prisma.$MetricValuePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends MetricValueCountArgs>(args?: Prisma.Subset<T, MetricValueCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], MetricValueCountAggregateOutputType> : number>;
    aggregate<T extends MetricValueAggregateArgs>(args: Prisma.Subset<T, MetricValueAggregateArgs>): Prisma.PrismaPromise<GetMetricValueAggregateType<T>>;
    groupBy<T extends MetricValueGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: MetricValueGroupByArgs['orderBy'];
    } : {
        orderBy?: MetricValueGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, MetricValueGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMetricValueGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: MetricValueFieldRefs;
}
export interface Prisma__MetricValueClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    metricDefinition<T extends Prisma.MetricDefinitionDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.MetricDefinitionDefaultArgs<ExtArgs>>): Prisma.Prisma__MetricDefinitionClient<runtime.Types.Result.GetResult<Prisma.$MetricDefinitionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface MetricValueFieldRefs {
    readonly id: Prisma.FieldRef<"MetricValue", 'String'>;
    readonly metricDefinitionId: Prisma.FieldRef<"MetricValue", 'String'>;
    readonly recordedAt: Prisma.FieldRef<"MetricValue", 'DateTime'>;
    readonly value: Prisma.FieldRef<"MetricValue", 'Float'>;
    readonly dimension: Prisma.FieldRef<"MetricValue", 'Json'>;
    readonly createdAt: Prisma.FieldRef<"MetricValue", 'DateTime'>;
}
export type MetricValueFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    where: Prisma.MetricValueWhereUniqueInput;
};
export type MetricValueFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    where: Prisma.MetricValueWhereUniqueInput;
};
export type MetricValueFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type MetricValueFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type MetricValueFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type MetricValueCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricValueCreateInput, Prisma.MetricValueUncheckedCreateInput>;
};
export type MetricValueCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.MetricValueCreateManyInput | Prisma.MetricValueCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MetricValueCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    data: Prisma.MetricValueCreateManyInput | Prisma.MetricValueCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.MetricValueIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type MetricValueUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricValueUpdateInput, Prisma.MetricValueUncheckedUpdateInput>;
    where: Prisma.MetricValueWhereUniqueInput;
};
export type MetricValueUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.MetricValueUpdateManyMutationInput, Prisma.MetricValueUncheckedUpdateManyInput>;
    where?: Prisma.MetricValueWhereInput;
    limit?: number;
};
export type MetricValueUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MetricValueUpdateManyMutationInput, Prisma.MetricValueUncheckedUpdateManyInput>;
    where?: Prisma.MetricValueWhereInput;
    limit?: number;
    include?: Prisma.MetricValueIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type MetricValueUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    where: Prisma.MetricValueWhereUniqueInput;
    create: Prisma.XOR<Prisma.MetricValueCreateInput, Prisma.MetricValueUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.MetricValueUpdateInput, Prisma.MetricValueUncheckedUpdateInput>;
};
export type MetricValueDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
    where: Prisma.MetricValueWhereUniqueInput;
};
export type MetricValueDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MetricValueWhereInput;
    limit?: number;
};
export type MetricValueDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MetricValueSelect<ExtArgs> | null;
    omit?: Prisma.MetricValueOmit<ExtArgs> | null;
    include?: Prisma.MetricValueInclude<ExtArgs> | null;
};
