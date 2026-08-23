import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type FeatureTechnologyModel = runtime.Types.Result.DefaultSelection<Prisma.$FeatureTechnologyPayload>;
export type AggregateFeatureTechnology = {
    _count: FeatureTechnologyCountAggregateOutputType | null;
    _min: FeatureTechnologyMinAggregateOutputType | null;
    _max: FeatureTechnologyMaxAggregateOutputType | null;
};
export type FeatureTechnologyMinAggregateOutputType = {
    featureId: string | null;
    technologyId: string | null;
    createdAt: Date | null;
};
export type FeatureTechnologyMaxAggregateOutputType = {
    featureId: string | null;
    technologyId: string | null;
    createdAt: Date | null;
};
export type FeatureTechnologyCountAggregateOutputType = {
    featureId: number;
    technologyId: number;
    createdAt: number;
    _all: number;
};
export type FeatureTechnologyMinAggregateInputType = {
    featureId?: true;
    technologyId?: true;
    createdAt?: true;
};
export type FeatureTechnologyMaxAggregateInputType = {
    featureId?: true;
    technologyId?: true;
    createdAt?: true;
};
export type FeatureTechnologyCountAggregateInputType = {
    featureId?: true;
    technologyId?: true;
    createdAt?: true;
    _all?: true;
};
export type FeatureTechnologyAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureTechnologyWhereInput;
    orderBy?: Prisma.FeatureTechnologyOrderByWithRelationInput | Prisma.FeatureTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.FeatureTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | FeatureTechnologyCountAggregateInputType;
    _min?: FeatureTechnologyMinAggregateInputType;
    _max?: FeatureTechnologyMaxAggregateInputType;
};
export type GetFeatureTechnologyAggregateType<T extends FeatureTechnologyAggregateArgs> = {
    [P in keyof T & keyof AggregateFeatureTechnology]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateFeatureTechnology[P]> : Prisma.GetScalarType<T[P], AggregateFeatureTechnology[P]>;
};
export type FeatureTechnologyGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureTechnologyWhereInput;
    orderBy?: Prisma.FeatureTechnologyOrderByWithAggregationInput | Prisma.FeatureTechnologyOrderByWithAggregationInput[];
    by: Prisma.FeatureTechnologyScalarFieldEnum[] | Prisma.FeatureTechnologyScalarFieldEnum;
    having?: Prisma.FeatureTechnologyScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: FeatureTechnologyCountAggregateInputType | true;
    _min?: FeatureTechnologyMinAggregateInputType;
    _max?: FeatureTechnologyMaxAggregateInputType;
};
export type FeatureTechnologyGroupByOutputType = {
    featureId: string;
    technologyId: string;
    createdAt: Date;
    _count: FeatureTechnologyCountAggregateOutputType | null;
    _min: FeatureTechnologyMinAggregateOutputType | null;
    _max: FeatureTechnologyMaxAggregateOutputType | null;
};
export type GetFeatureTechnologyGroupByPayload<T extends FeatureTechnologyGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<FeatureTechnologyGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof FeatureTechnologyGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], FeatureTechnologyGroupByOutputType[P]> : Prisma.GetScalarType<T[P], FeatureTechnologyGroupByOutputType[P]>;
}>>;
export type FeatureTechnologyWhereInput = {
    AND?: Prisma.FeatureTechnologyWhereInput | Prisma.FeatureTechnologyWhereInput[];
    OR?: Prisma.FeatureTechnologyWhereInput[];
    NOT?: Prisma.FeatureTechnologyWhereInput | Prisma.FeatureTechnologyWhereInput[];
    featureId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    technologyId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"FeatureTechnology"> | Date | string;
    feature?: Prisma.XOR<Prisma.FeatureScalarRelationFilter, Prisma.FeatureWhereInput>;
    technology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
};
export type FeatureTechnologyOrderByWithRelationInput = {
    featureId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    feature?: Prisma.FeatureOrderByWithRelationInput;
    technology?: Prisma.TechnologyOrderByWithRelationInput;
};
export type FeatureTechnologyWhereUniqueInput = Prisma.AtLeast<{
    featureId_technologyId?: Prisma.FeatureTechnologyFeatureIdTechnologyIdCompoundUniqueInput;
    AND?: Prisma.FeatureTechnologyWhereInput | Prisma.FeatureTechnologyWhereInput[];
    OR?: Prisma.FeatureTechnologyWhereInput[];
    NOT?: Prisma.FeatureTechnologyWhereInput | Prisma.FeatureTechnologyWhereInput[];
    featureId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    technologyId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"FeatureTechnology"> | Date | string;
    feature?: Prisma.XOR<Prisma.FeatureScalarRelationFilter, Prisma.FeatureWhereInput>;
    technology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
}, "featureId_technologyId">;
export type FeatureTechnologyOrderByWithAggregationInput = {
    featureId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.FeatureTechnologyCountOrderByAggregateInput;
    _max?: Prisma.FeatureTechnologyMaxOrderByAggregateInput;
    _min?: Prisma.FeatureTechnologyMinOrderByAggregateInput;
};
export type FeatureTechnologyScalarWhereWithAggregatesInput = {
    AND?: Prisma.FeatureTechnologyScalarWhereWithAggregatesInput | Prisma.FeatureTechnologyScalarWhereWithAggregatesInput[];
    OR?: Prisma.FeatureTechnologyScalarWhereWithAggregatesInput[];
    NOT?: Prisma.FeatureTechnologyScalarWhereWithAggregatesInput | Prisma.FeatureTechnologyScalarWhereWithAggregatesInput[];
    featureId?: Prisma.StringWithAggregatesFilter<"FeatureTechnology"> | string;
    technologyId?: Prisma.StringWithAggregatesFilter<"FeatureTechnology"> | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"FeatureTechnology"> | Date | string;
};
export type FeatureTechnologyCreateInput = {
    createdAt?: Date | string;
    feature: Prisma.FeatureCreateNestedOneWithoutTechnologiesInput;
    technology: Prisma.TechnologyCreateNestedOneWithoutFeaturesInput;
};
export type FeatureTechnologyUncheckedCreateInput = {
    featureId: string;
    technologyId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyUpdateInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    feature?: Prisma.FeatureUpdateOneRequiredWithoutTechnologiesNestedInput;
    technology?: Prisma.TechnologyUpdateOneRequiredWithoutFeaturesNestedInput;
};
export type FeatureTechnologyUncheckedUpdateInput = {
    featureId?: Prisma.StringFieldUpdateOperationsInput | string;
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyCreateManyInput = {
    featureId: string;
    technologyId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyUpdateManyMutationInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyUncheckedUpdateManyInput = {
    featureId?: Prisma.StringFieldUpdateOperationsInput | string;
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyListRelationFilter = {
    every?: Prisma.FeatureTechnologyWhereInput;
    some?: Prisma.FeatureTechnologyWhereInput;
    none?: Prisma.FeatureTechnologyWhereInput;
};
export type FeatureTechnologyOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type FeatureTechnologyFeatureIdTechnologyIdCompoundUniqueInput = {
    featureId: string;
    technologyId: string;
};
export type FeatureTechnologyCountOrderByAggregateInput = {
    featureId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type FeatureTechnologyMaxOrderByAggregateInput = {
    featureId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type FeatureTechnologyMinOrderByAggregateInput = {
    featureId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type FeatureTechnologyCreateNestedManyWithoutTechnologyInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.FeatureTechnologyCreateWithoutTechnologyInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyTechnologyInputEnvelope;
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
};
export type FeatureTechnologyUncheckedCreateNestedManyWithoutTechnologyInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.FeatureTechnologyCreateWithoutTechnologyInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyTechnologyInputEnvelope;
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
};
export type FeatureTechnologyUpdateManyWithoutTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.FeatureTechnologyCreateWithoutTechnologyInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput[];
    upsert?: Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutTechnologyInput | Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutTechnologyInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyTechnologyInputEnvelope;
    set?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    disconnect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    delete?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    update?: Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutTechnologyInput | Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutTechnologyInput[];
    updateMany?: Prisma.FeatureTechnologyUpdateManyWithWhereWithoutTechnologyInput | Prisma.FeatureTechnologyUpdateManyWithWhereWithoutTechnologyInput[];
    deleteMany?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
};
export type FeatureTechnologyUncheckedUpdateManyWithoutTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.FeatureTechnologyCreateWithoutTechnologyInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.FeatureTechnologyCreateOrConnectWithoutTechnologyInput[];
    upsert?: Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutTechnologyInput | Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutTechnologyInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyTechnologyInputEnvelope;
    set?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    disconnect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    delete?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    update?: Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutTechnologyInput | Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutTechnologyInput[];
    updateMany?: Prisma.FeatureTechnologyUpdateManyWithWhereWithoutTechnologyInput | Prisma.FeatureTechnologyUpdateManyWithWhereWithoutTechnologyInput[];
    deleteMany?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
};
export type FeatureTechnologyCreateNestedManyWithoutFeatureInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput> | Prisma.FeatureTechnologyCreateWithoutFeatureInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput | Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyFeatureInputEnvelope;
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
};
export type FeatureTechnologyUncheckedCreateNestedManyWithoutFeatureInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput> | Prisma.FeatureTechnologyCreateWithoutFeatureInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput | Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyFeatureInputEnvelope;
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
};
export type FeatureTechnologyUpdateManyWithoutFeatureNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput> | Prisma.FeatureTechnologyCreateWithoutFeatureInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput | Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput[];
    upsert?: Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutFeatureInput | Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutFeatureInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyFeatureInputEnvelope;
    set?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    disconnect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    delete?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    update?: Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutFeatureInput | Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutFeatureInput[];
    updateMany?: Prisma.FeatureTechnologyUpdateManyWithWhereWithoutFeatureInput | Prisma.FeatureTechnologyUpdateManyWithWhereWithoutFeatureInput[];
    deleteMany?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
};
export type FeatureTechnologyUncheckedUpdateManyWithoutFeatureNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput> | Prisma.FeatureTechnologyCreateWithoutFeatureInput[] | Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput[];
    connectOrCreate?: Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput | Prisma.FeatureTechnologyCreateOrConnectWithoutFeatureInput[];
    upsert?: Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutFeatureInput | Prisma.FeatureTechnologyUpsertWithWhereUniqueWithoutFeatureInput[];
    createMany?: Prisma.FeatureTechnologyCreateManyFeatureInputEnvelope;
    set?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    disconnect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    delete?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    connect?: Prisma.FeatureTechnologyWhereUniqueInput | Prisma.FeatureTechnologyWhereUniqueInput[];
    update?: Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutFeatureInput | Prisma.FeatureTechnologyUpdateWithWhereUniqueWithoutFeatureInput[];
    updateMany?: Prisma.FeatureTechnologyUpdateManyWithWhereWithoutFeatureInput | Prisma.FeatureTechnologyUpdateManyWithWhereWithoutFeatureInput[];
    deleteMany?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
};
export type FeatureTechnologyCreateWithoutTechnologyInput = {
    createdAt?: Date | string;
    feature: Prisma.FeatureCreateNestedOneWithoutTechnologiesInput;
};
export type FeatureTechnologyUncheckedCreateWithoutTechnologyInput = {
    featureId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyCreateOrConnectWithoutTechnologyInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput>;
};
export type FeatureTechnologyCreateManyTechnologyInputEnvelope = {
    data: Prisma.FeatureTechnologyCreateManyTechnologyInput | Prisma.FeatureTechnologyCreateManyTechnologyInput[];
    skipDuplicates?: boolean;
};
export type FeatureTechnologyUpsertWithWhereUniqueWithoutTechnologyInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    update: Prisma.XOR<Prisma.FeatureTechnologyUpdateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedUpdateWithoutTechnologyInput>;
    create: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedCreateWithoutTechnologyInput>;
};
export type FeatureTechnologyUpdateWithWhereUniqueWithoutTechnologyInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateWithoutTechnologyInput, Prisma.FeatureTechnologyUncheckedUpdateWithoutTechnologyInput>;
};
export type FeatureTechnologyUpdateManyWithWhereWithoutTechnologyInput = {
    where: Prisma.FeatureTechnologyScalarWhereInput;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateManyMutationInput, Prisma.FeatureTechnologyUncheckedUpdateManyWithoutTechnologyInput>;
};
export type FeatureTechnologyScalarWhereInput = {
    AND?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
    OR?: Prisma.FeatureTechnologyScalarWhereInput[];
    NOT?: Prisma.FeatureTechnologyScalarWhereInput | Prisma.FeatureTechnologyScalarWhereInput[];
    featureId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    technologyId?: Prisma.StringFilter<"FeatureTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"FeatureTechnology"> | Date | string;
};
export type FeatureTechnologyCreateWithoutFeatureInput = {
    createdAt?: Date | string;
    technology: Prisma.TechnologyCreateNestedOneWithoutFeaturesInput;
};
export type FeatureTechnologyUncheckedCreateWithoutFeatureInput = {
    technologyId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyCreateOrConnectWithoutFeatureInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput>;
};
export type FeatureTechnologyCreateManyFeatureInputEnvelope = {
    data: Prisma.FeatureTechnologyCreateManyFeatureInput | Prisma.FeatureTechnologyCreateManyFeatureInput[];
    skipDuplicates?: boolean;
};
export type FeatureTechnologyUpsertWithWhereUniqueWithoutFeatureInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    update: Prisma.XOR<Prisma.FeatureTechnologyUpdateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedUpdateWithoutFeatureInput>;
    create: Prisma.XOR<Prisma.FeatureTechnologyCreateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedCreateWithoutFeatureInput>;
};
export type FeatureTechnologyUpdateWithWhereUniqueWithoutFeatureInput = {
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateWithoutFeatureInput, Prisma.FeatureTechnologyUncheckedUpdateWithoutFeatureInput>;
};
export type FeatureTechnologyUpdateManyWithWhereWithoutFeatureInput = {
    where: Prisma.FeatureTechnologyScalarWhereInput;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateManyMutationInput, Prisma.FeatureTechnologyUncheckedUpdateManyWithoutFeatureInput>;
};
export type FeatureTechnologyCreateManyTechnologyInput = {
    featureId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyUpdateWithoutTechnologyInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    feature?: Prisma.FeatureUpdateOneRequiredWithoutTechnologiesNestedInput;
};
export type FeatureTechnologyUncheckedUpdateWithoutTechnologyInput = {
    featureId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyUncheckedUpdateManyWithoutTechnologyInput = {
    featureId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyCreateManyFeatureInput = {
    technologyId: string;
    createdAt?: Date | string;
};
export type FeatureTechnologyUpdateWithoutFeatureInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    technology?: Prisma.TechnologyUpdateOneRequiredWithoutFeaturesNestedInput;
};
export type FeatureTechnologyUncheckedUpdateWithoutFeatureInput = {
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologyUncheckedUpdateManyWithoutFeatureInput = {
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureTechnologySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    featureId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["featureTechnology"]>;
export type FeatureTechnologySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    featureId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["featureTechnology"]>;
export type FeatureTechnologySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    featureId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["featureTechnology"]>;
export type FeatureTechnologySelectScalar = {
    featureId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
};
export type FeatureTechnologyOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"featureId" | "technologyId" | "createdAt", ExtArgs["result"]["featureTechnology"]>;
export type FeatureTechnologyInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type FeatureTechnologyIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type FeatureTechnologyIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    feature?: boolean | Prisma.FeatureDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type $FeatureTechnologyPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "FeatureTechnology";
    objects: {
        feature: Prisma.$FeaturePayload<ExtArgs>;
        technology: Prisma.$TechnologyPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        featureId: string;
        technologyId: string;
        createdAt: Date;
    }, ExtArgs["result"]["featureTechnology"]>;
    composites: {};
};
export type FeatureTechnologyGetPayload<S extends boolean | null | undefined | FeatureTechnologyDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload, S>;
export type FeatureTechnologyCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<FeatureTechnologyFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: FeatureTechnologyCountAggregateInputType | true;
};
export interface FeatureTechnologyDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['FeatureTechnology'];
        meta: {
            name: 'FeatureTechnology';
        };
    };
    findUnique<T extends FeatureTechnologyFindUniqueArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyFindUniqueArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends FeatureTechnologyFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends FeatureTechnologyFindFirstArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyFindFirstArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends FeatureTechnologyFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends FeatureTechnologyFindManyArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends FeatureTechnologyCreateArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyCreateArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends FeatureTechnologyCreateManyArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends FeatureTechnologyCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends FeatureTechnologyDeleteArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyDeleteArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends FeatureTechnologyUpdateArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyUpdateArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends FeatureTechnologyDeleteManyArgs>(args?: Prisma.SelectSubset<T, FeatureTechnologyDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends FeatureTechnologyUpdateManyArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends FeatureTechnologyUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends FeatureTechnologyUpsertArgs>(args: Prisma.SelectSubset<T, FeatureTechnologyUpsertArgs<ExtArgs>>): Prisma.Prisma__FeatureTechnologyClient<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends FeatureTechnologyCountArgs>(args?: Prisma.Subset<T, FeatureTechnologyCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], FeatureTechnologyCountAggregateOutputType> : number>;
    aggregate<T extends FeatureTechnologyAggregateArgs>(args: Prisma.Subset<T, FeatureTechnologyAggregateArgs>): Prisma.PrismaPromise<GetFeatureTechnologyAggregateType<T>>;
    groupBy<T extends FeatureTechnologyGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: FeatureTechnologyGroupByArgs['orderBy'];
    } : {
        orderBy?: FeatureTechnologyGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, FeatureTechnologyGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetFeatureTechnologyGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: FeatureTechnologyFieldRefs;
}
export interface Prisma__FeatureTechnologyClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    feature<T extends Prisma.FeatureDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.FeatureDefaultArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    technology<T extends Prisma.TechnologyDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.TechnologyDefaultArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface FeatureTechnologyFieldRefs {
    readonly featureId: Prisma.FieldRef<"FeatureTechnology", 'String'>;
    readonly technologyId: Prisma.FieldRef<"FeatureTechnology", 'String'>;
    readonly createdAt: Prisma.FieldRef<"FeatureTechnology", 'DateTime'>;
}
export type FeatureTechnologyFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where: Prisma.FeatureTechnologyWhereUniqueInput;
};
export type FeatureTechnologyFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where: Prisma.FeatureTechnologyWhereUniqueInput;
};
export type FeatureTechnologyFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where?: Prisma.FeatureTechnologyWhereInput;
    orderBy?: Prisma.FeatureTechnologyOrderByWithRelationInput | Prisma.FeatureTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.FeatureTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureTechnologyScalarFieldEnum | Prisma.FeatureTechnologyScalarFieldEnum[];
};
export type FeatureTechnologyFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where?: Prisma.FeatureTechnologyWhereInput;
    orderBy?: Prisma.FeatureTechnologyOrderByWithRelationInput | Prisma.FeatureTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.FeatureTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureTechnologyScalarFieldEnum | Prisma.FeatureTechnologyScalarFieldEnum[];
};
export type FeatureTechnologyFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where?: Prisma.FeatureTechnologyWhereInput;
    orderBy?: Prisma.FeatureTechnologyOrderByWithRelationInput | Prisma.FeatureTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.FeatureTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureTechnologyScalarFieldEnum | Prisma.FeatureTechnologyScalarFieldEnum[];
};
export type FeatureTechnologyCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureTechnologyCreateInput, Prisma.FeatureTechnologyUncheckedCreateInput>;
};
export type FeatureTechnologyCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.FeatureTechnologyCreateManyInput | Prisma.FeatureTechnologyCreateManyInput[];
    skipDuplicates?: boolean;
};
export type FeatureTechnologyCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    data: Prisma.FeatureTechnologyCreateManyInput | Prisma.FeatureTechnologyCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.FeatureTechnologyIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type FeatureTechnologyUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateInput, Prisma.FeatureTechnologyUncheckedUpdateInput>;
    where: Prisma.FeatureTechnologyWhereUniqueInput;
};
export type FeatureTechnologyUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateManyMutationInput, Prisma.FeatureTechnologyUncheckedUpdateManyInput>;
    where?: Prisma.FeatureTechnologyWhereInput;
    limit?: number;
};
export type FeatureTechnologyUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureTechnologyUpdateManyMutationInput, Prisma.FeatureTechnologyUncheckedUpdateManyInput>;
    where?: Prisma.FeatureTechnologyWhereInput;
    limit?: number;
    include?: Prisma.FeatureTechnologyIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type FeatureTechnologyUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where: Prisma.FeatureTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureTechnologyCreateInput, Prisma.FeatureTechnologyUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.FeatureTechnologyUpdateInput, Prisma.FeatureTechnologyUncheckedUpdateInput>;
};
export type FeatureTechnologyDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
    where: Prisma.FeatureTechnologyWhereUniqueInput;
};
export type FeatureTechnologyDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureTechnologyWhereInput;
    limit?: number;
};
export type FeatureTechnologyDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureTechnologySelect<ExtArgs> | null;
    omit?: Prisma.FeatureTechnologyOmit<ExtArgs> | null;
    include?: Prisma.FeatureTechnologyInclude<ExtArgs> | null;
};
