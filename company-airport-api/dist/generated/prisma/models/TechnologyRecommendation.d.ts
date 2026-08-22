import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type TechnologyRecommendationModel = runtime.Types.Result.DefaultSelection<Prisma.$TechnologyRecommendationPayload>;
export type AggregateTechnologyRecommendation = {
    _count: TechnologyRecommendationCountAggregateOutputType | null;
    _avg: TechnologyRecommendationAvgAggregateOutputType | null;
    _sum: TechnologyRecommendationSumAggregateOutputType | null;
    _min: TechnologyRecommendationMinAggregateOutputType | null;
    _max: TechnologyRecommendationMaxAggregateOutputType | null;
};
export type TechnologyRecommendationAvgAggregateOutputType = {
    confidenceScore: number | null;
};
export type TechnologyRecommendationSumAggregateOutputType = {
    confidenceScore: number | null;
};
export type TechnologyRecommendationMinAggregateOutputType = {
    id: string | null;
    currentTechnologyId: string | null;
    recommendedTechnologyId: string | null;
    rationale: string | null;
    confidenceScore: number | null;
    status: $Enums.RecommendationStatus | null;
    createdAt: Date | null;
    resolvedAt: Date | null;
};
export type TechnologyRecommendationMaxAggregateOutputType = {
    id: string | null;
    currentTechnologyId: string | null;
    recommendedTechnologyId: string | null;
    rationale: string | null;
    confidenceScore: number | null;
    status: $Enums.RecommendationStatus | null;
    createdAt: Date | null;
    resolvedAt: Date | null;
};
export type TechnologyRecommendationCountAggregateOutputType = {
    id: number;
    currentTechnologyId: number;
    recommendedTechnologyId: number;
    rationale: number;
    confidenceScore: number;
    status: number;
    createdAt: number;
    resolvedAt: number;
    _all: number;
};
export type TechnologyRecommendationAvgAggregateInputType = {
    confidenceScore?: true;
};
export type TechnologyRecommendationSumAggregateInputType = {
    confidenceScore?: true;
};
export type TechnologyRecommendationMinAggregateInputType = {
    id?: true;
    currentTechnologyId?: true;
    recommendedTechnologyId?: true;
    rationale?: true;
    confidenceScore?: true;
    status?: true;
    createdAt?: true;
    resolvedAt?: true;
};
export type TechnologyRecommendationMaxAggregateInputType = {
    id?: true;
    currentTechnologyId?: true;
    recommendedTechnologyId?: true;
    rationale?: true;
    confidenceScore?: true;
    status?: true;
    createdAt?: true;
    resolvedAt?: true;
};
export type TechnologyRecommendationCountAggregateInputType = {
    id?: true;
    currentTechnologyId?: true;
    recommendedTechnologyId?: true;
    rationale?: true;
    confidenceScore?: true;
    status?: true;
    createdAt?: true;
    resolvedAt?: true;
    _all?: true;
};
export type TechnologyRecommendationAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyRecommendationWhereInput;
    orderBy?: Prisma.TechnologyRecommendationOrderByWithRelationInput | Prisma.TechnologyRecommendationOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyRecommendationWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | TechnologyRecommendationCountAggregateInputType;
    _avg?: TechnologyRecommendationAvgAggregateInputType;
    _sum?: TechnologyRecommendationSumAggregateInputType;
    _min?: TechnologyRecommendationMinAggregateInputType;
    _max?: TechnologyRecommendationMaxAggregateInputType;
};
export type GetTechnologyRecommendationAggregateType<T extends TechnologyRecommendationAggregateArgs> = {
    [P in keyof T & keyof AggregateTechnologyRecommendation]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateTechnologyRecommendation[P]> : Prisma.GetScalarType<T[P], AggregateTechnologyRecommendation[P]>;
};
export type TechnologyRecommendationGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyRecommendationWhereInput;
    orderBy?: Prisma.TechnologyRecommendationOrderByWithAggregationInput | Prisma.TechnologyRecommendationOrderByWithAggregationInput[];
    by: Prisma.TechnologyRecommendationScalarFieldEnum[] | Prisma.TechnologyRecommendationScalarFieldEnum;
    having?: Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: TechnologyRecommendationCountAggregateInputType | true;
    _avg?: TechnologyRecommendationAvgAggregateInputType;
    _sum?: TechnologyRecommendationSumAggregateInputType;
    _min?: TechnologyRecommendationMinAggregateInputType;
    _max?: TechnologyRecommendationMaxAggregateInputType;
};
export type TechnologyRecommendationGroupByOutputType = {
    id: string;
    currentTechnologyId: string;
    recommendedTechnologyId: string;
    rationale: string | null;
    confidenceScore: number | null;
    status: $Enums.RecommendationStatus;
    createdAt: Date;
    resolvedAt: Date | null;
    _count: TechnologyRecommendationCountAggregateOutputType | null;
    _avg: TechnologyRecommendationAvgAggregateOutputType | null;
    _sum: TechnologyRecommendationSumAggregateOutputType | null;
    _min: TechnologyRecommendationMinAggregateOutputType | null;
    _max: TechnologyRecommendationMaxAggregateOutputType | null;
};
export type GetTechnologyRecommendationGroupByPayload<T extends TechnologyRecommendationGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<TechnologyRecommendationGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof TechnologyRecommendationGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], TechnologyRecommendationGroupByOutputType[P]> : Prisma.GetScalarType<T[P], TechnologyRecommendationGroupByOutputType[P]>;
}>>;
export type TechnologyRecommendationWhereInput = {
    AND?: Prisma.TechnologyRecommendationWhereInput | Prisma.TechnologyRecommendationWhereInput[];
    OR?: Prisma.TechnologyRecommendationWhereInput[];
    NOT?: Prisma.TechnologyRecommendationWhereInput | Prisma.TechnologyRecommendationWhereInput[];
    id?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    currentTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    recommendedTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    rationale?: Prisma.StringNullableFilter<"TechnologyRecommendation"> | string | null;
    confidenceScore?: Prisma.FloatNullableFilter<"TechnologyRecommendation"> | number | null;
    status?: Prisma.EnumRecommendationStatusFilter<"TechnologyRecommendation"> | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFilter<"TechnologyRecommendation"> | Date | string;
    resolvedAt?: Prisma.DateTimeNullableFilter<"TechnologyRecommendation"> | Date | string | null;
    currentTechnology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
    recommendedTechnology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
};
export type TechnologyRecommendationOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    currentTechnologyId?: Prisma.SortOrder;
    recommendedTechnologyId?: Prisma.SortOrder;
    rationale?: Prisma.SortOrderInput | Prisma.SortOrder;
    confidenceScore?: Prisma.SortOrderInput | Prisma.SortOrder;
    status?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    resolvedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    currentTechnology?: Prisma.TechnologyOrderByWithRelationInput;
    recommendedTechnology?: Prisma.TechnologyOrderByWithRelationInput;
};
export type TechnologyRecommendationWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.TechnologyRecommendationWhereInput | Prisma.TechnologyRecommendationWhereInput[];
    OR?: Prisma.TechnologyRecommendationWhereInput[];
    NOT?: Prisma.TechnologyRecommendationWhereInput | Prisma.TechnologyRecommendationWhereInput[];
    currentTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    recommendedTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    rationale?: Prisma.StringNullableFilter<"TechnologyRecommendation"> | string | null;
    confidenceScore?: Prisma.FloatNullableFilter<"TechnologyRecommendation"> | number | null;
    status?: Prisma.EnumRecommendationStatusFilter<"TechnologyRecommendation"> | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFilter<"TechnologyRecommendation"> | Date | string;
    resolvedAt?: Prisma.DateTimeNullableFilter<"TechnologyRecommendation"> | Date | string | null;
    currentTechnology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
    recommendedTechnology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
}, "id">;
export type TechnologyRecommendationOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    currentTechnologyId?: Prisma.SortOrder;
    recommendedTechnologyId?: Prisma.SortOrder;
    rationale?: Prisma.SortOrderInput | Prisma.SortOrder;
    confidenceScore?: Prisma.SortOrderInput | Prisma.SortOrder;
    status?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    resolvedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.TechnologyRecommendationCountOrderByAggregateInput;
    _avg?: Prisma.TechnologyRecommendationAvgOrderByAggregateInput;
    _max?: Prisma.TechnologyRecommendationMaxOrderByAggregateInput;
    _min?: Prisma.TechnologyRecommendationMinOrderByAggregateInput;
    _sum?: Prisma.TechnologyRecommendationSumOrderByAggregateInput;
};
export type TechnologyRecommendationScalarWhereWithAggregatesInput = {
    AND?: Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput | Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput[];
    OR?: Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput[];
    NOT?: Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput | Prisma.TechnologyRecommendationScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"TechnologyRecommendation"> | string;
    currentTechnologyId?: Prisma.StringWithAggregatesFilter<"TechnologyRecommendation"> | string;
    recommendedTechnologyId?: Prisma.StringWithAggregatesFilter<"TechnologyRecommendation"> | string;
    rationale?: Prisma.StringNullableWithAggregatesFilter<"TechnologyRecommendation"> | string | null;
    confidenceScore?: Prisma.FloatNullableWithAggregatesFilter<"TechnologyRecommendation"> | number | null;
    status?: Prisma.EnumRecommendationStatusWithAggregatesFilter<"TechnologyRecommendation"> | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"TechnologyRecommendation"> | Date | string;
    resolvedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"TechnologyRecommendation"> | Date | string | null;
};
export type TechnologyRecommendationCreateInput = {
    id?: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
    currentTechnology: Prisma.TechnologyCreateNestedOneWithoutRecommendationsAsCurrentInput;
    recommendedTechnology: Prisma.TechnologyCreateNestedOneWithoutRecommendationsAsRecommendedInput;
};
export type TechnologyRecommendationUncheckedCreateInput = {
    id?: string;
    currentTechnologyId: string;
    recommendedTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    currentTechnology?: Prisma.TechnologyUpdateOneRequiredWithoutRecommendationsAsCurrentNestedInput;
    recommendedTechnology?: Prisma.TechnologyUpdateOneRequiredWithoutRecommendationsAsRecommendedNestedInput;
};
export type TechnologyRecommendationUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    currentTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    recommendedTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationCreateManyInput = {
    id?: string;
    currentTechnologyId: string;
    recommendedTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    currentTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    recommendedTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationListRelationFilter = {
    every?: Prisma.TechnologyRecommendationWhereInput;
    some?: Prisma.TechnologyRecommendationWhereInput;
    none?: Prisma.TechnologyRecommendationWhereInput;
};
export type TechnologyRecommendationOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type TechnologyRecommendationCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    currentTechnologyId?: Prisma.SortOrder;
    recommendedTechnologyId?: Prisma.SortOrder;
    rationale?: Prisma.SortOrder;
    confidenceScore?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    resolvedAt?: Prisma.SortOrder;
};
export type TechnologyRecommendationAvgOrderByAggregateInput = {
    confidenceScore?: Prisma.SortOrder;
};
export type TechnologyRecommendationMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    currentTechnologyId?: Prisma.SortOrder;
    recommendedTechnologyId?: Prisma.SortOrder;
    rationale?: Prisma.SortOrder;
    confidenceScore?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    resolvedAt?: Prisma.SortOrder;
};
export type TechnologyRecommendationMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    currentTechnologyId?: Prisma.SortOrder;
    recommendedTechnologyId?: Prisma.SortOrder;
    rationale?: Prisma.SortOrder;
    confidenceScore?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    resolvedAt?: Prisma.SortOrder;
};
export type TechnologyRecommendationSumOrderByAggregateInput = {
    confidenceScore?: Prisma.SortOrder;
};
export type TechnologyRecommendationCreateNestedManyWithoutCurrentTechnologyInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInputEnvelope;
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
};
export type TechnologyRecommendationCreateNestedManyWithoutRecommendedTechnologyInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInputEnvelope;
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
};
export type TechnologyRecommendationUncheckedCreateNestedManyWithoutCurrentTechnologyInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInputEnvelope;
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
};
export type TechnologyRecommendationUncheckedCreateNestedManyWithoutRecommendedTechnologyInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInputEnvelope;
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
};
export type TechnologyRecommendationUpdateManyWithoutCurrentTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput[];
    upsert?: Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutCurrentTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInputEnvelope;
    set?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    disconnect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    delete?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    update?: Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutCurrentTechnologyInput[];
    updateMany?: Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutCurrentTechnologyInput[];
    deleteMany?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
};
export type TechnologyRecommendationUpdateManyWithoutRecommendedTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput[];
    upsert?: Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutRecommendedTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInputEnvelope;
    set?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    disconnect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    delete?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    update?: Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutRecommendedTechnologyInput[];
    updateMany?: Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutRecommendedTechnologyInput[];
    deleteMany?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
};
export type TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput[];
    upsert?: Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutCurrentTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInputEnvelope;
    set?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    disconnect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    delete?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    update?: Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutCurrentTechnologyInput[];
    updateMany?: Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutCurrentTechnologyInput | Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutCurrentTechnologyInput[];
    deleteMany?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
};
export type TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput> | Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput[] | Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput[];
    connectOrCreate?: Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput[];
    upsert?: Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpsertWithWhereUniqueWithoutRecommendedTechnologyInput[];
    createMany?: Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInputEnvelope;
    set?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    disconnect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    delete?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    connect?: Prisma.TechnologyRecommendationWhereUniqueInput | Prisma.TechnologyRecommendationWhereUniqueInput[];
    update?: Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpdateWithWhereUniqueWithoutRecommendedTechnologyInput[];
    updateMany?: Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutRecommendedTechnologyInput | Prisma.TechnologyRecommendationUpdateManyWithWhereWithoutRecommendedTechnologyInput[];
    deleteMany?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
};
export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null;
    increment?: number;
    decrement?: number;
    multiply?: number;
    divide?: number;
};
export type EnumRecommendationStatusFieldUpdateOperationsInput = {
    set?: $Enums.RecommendationStatus;
};
export type TechnologyRecommendationCreateWithoutCurrentTechnologyInput = {
    id?: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
    recommendedTechnology: Prisma.TechnologyCreateNestedOneWithoutRecommendationsAsRecommendedInput;
};
export type TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput = {
    id?: string;
    recommendedTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationCreateOrConnectWithoutCurrentTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput>;
};
export type TechnologyRecommendationCreateManyCurrentTechnologyInputEnvelope = {
    data: Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInput | Prisma.TechnologyRecommendationCreateManyCurrentTechnologyInput[];
    skipDuplicates?: boolean;
};
export type TechnologyRecommendationCreateWithoutRecommendedTechnologyInput = {
    id?: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
    currentTechnology: Prisma.TechnologyCreateNestedOneWithoutRecommendationsAsCurrentInput;
};
export type TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput = {
    id?: string;
    currentTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationCreateOrConnectWithoutRecommendedTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput>;
};
export type TechnologyRecommendationCreateManyRecommendedTechnologyInputEnvelope = {
    data: Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInput | Prisma.TechnologyRecommendationCreateManyRecommendedTechnologyInput[];
    skipDuplicates?: boolean;
};
export type TechnologyRecommendationUpsertWithWhereUniqueWithoutCurrentTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    update: Prisma.XOR<Prisma.TechnologyRecommendationUpdateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedUpdateWithoutCurrentTechnologyInput>;
    create: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutCurrentTechnologyInput>;
};
export type TechnologyRecommendationUpdateWithWhereUniqueWithoutCurrentTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateWithoutCurrentTechnologyInput, Prisma.TechnologyRecommendationUncheckedUpdateWithoutCurrentTechnologyInput>;
};
export type TechnologyRecommendationUpdateManyWithWhereWithoutCurrentTechnologyInput = {
    where: Prisma.TechnologyRecommendationScalarWhereInput;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateManyMutationInput, Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyInput>;
};
export type TechnologyRecommendationScalarWhereInput = {
    AND?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
    OR?: Prisma.TechnologyRecommendationScalarWhereInput[];
    NOT?: Prisma.TechnologyRecommendationScalarWhereInput | Prisma.TechnologyRecommendationScalarWhereInput[];
    id?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    currentTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    recommendedTechnologyId?: Prisma.StringFilter<"TechnologyRecommendation"> | string;
    rationale?: Prisma.StringNullableFilter<"TechnologyRecommendation"> | string | null;
    confidenceScore?: Prisma.FloatNullableFilter<"TechnologyRecommendation"> | number | null;
    status?: Prisma.EnumRecommendationStatusFilter<"TechnologyRecommendation"> | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFilter<"TechnologyRecommendation"> | Date | string;
    resolvedAt?: Prisma.DateTimeNullableFilter<"TechnologyRecommendation"> | Date | string | null;
};
export type TechnologyRecommendationUpsertWithWhereUniqueWithoutRecommendedTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    update: Prisma.XOR<Prisma.TechnologyRecommendationUpdateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedUpdateWithoutRecommendedTechnologyInput>;
    create: Prisma.XOR<Prisma.TechnologyRecommendationCreateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedCreateWithoutRecommendedTechnologyInput>;
};
export type TechnologyRecommendationUpdateWithWhereUniqueWithoutRecommendedTechnologyInput = {
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateWithoutRecommendedTechnologyInput, Prisma.TechnologyRecommendationUncheckedUpdateWithoutRecommendedTechnologyInput>;
};
export type TechnologyRecommendationUpdateManyWithWhereWithoutRecommendedTechnologyInput = {
    where: Prisma.TechnologyRecommendationScalarWhereInput;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateManyMutationInput, Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyInput>;
};
export type TechnologyRecommendationCreateManyCurrentTechnologyInput = {
    id?: string;
    recommendedTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationCreateManyRecommendedTechnologyInput = {
    id?: string;
    currentTechnologyId: string;
    rationale?: string | null;
    confidenceScore?: number | null;
    status?: $Enums.RecommendationStatus;
    createdAt?: Date | string;
    resolvedAt?: Date | string | null;
};
export type TechnologyRecommendationUpdateWithoutCurrentTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    recommendedTechnology?: Prisma.TechnologyUpdateOneRequiredWithoutRecommendationsAsRecommendedNestedInput;
};
export type TechnologyRecommendationUncheckedUpdateWithoutCurrentTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recommendedTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    recommendedTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationUpdateWithoutRecommendedTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    currentTechnology?: Prisma.TechnologyUpdateOneRequiredWithoutRecommendationsAsCurrentNestedInput;
};
export type TechnologyRecommendationUncheckedUpdateWithoutRecommendedTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    currentTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    currentTechnologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    rationale?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    confidenceScore?: Prisma.NullableFloatFieldUpdateOperationsInput | number | null;
    status?: Prisma.EnumRecommendationStatusFieldUpdateOperationsInput | $Enums.RecommendationStatus;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    resolvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type TechnologyRecommendationSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    currentTechnologyId?: boolean;
    recommendedTechnologyId?: boolean;
    rationale?: boolean;
    confidenceScore?: boolean;
    status?: boolean;
    createdAt?: boolean;
    resolvedAt?: boolean;
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["technologyRecommendation"]>;
export type TechnologyRecommendationSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    currentTechnologyId?: boolean;
    recommendedTechnologyId?: boolean;
    rationale?: boolean;
    confidenceScore?: boolean;
    status?: boolean;
    createdAt?: boolean;
    resolvedAt?: boolean;
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["technologyRecommendation"]>;
export type TechnologyRecommendationSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    currentTechnologyId?: boolean;
    recommendedTechnologyId?: boolean;
    rationale?: boolean;
    confidenceScore?: boolean;
    status?: boolean;
    createdAt?: boolean;
    resolvedAt?: boolean;
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["technologyRecommendation"]>;
export type TechnologyRecommendationSelectScalar = {
    id?: boolean;
    currentTechnologyId?: boolean;
    recommendedTechnologyId?: boolean;
    rationale?: boolean;
    confidenceScore?: boolean;
    status?: boolean;
    createdAt?: boolean;
    resolvedAt?: boolean;
};
export type TechnologyRecommendationOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "currentTechnologyId" | "recommendedTechnologyId" | "rationale" | "confidenceScore" | "status" | "createdAt" | "resolvedAt", ExtArgs["result"]["technologyRecommendation"]>;
export type TechnologyRecommendationInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type TechnologyRecommendationIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type TechnologyRecommendationIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    currentTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
    recommendedTechnology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type $TechnologyRecommendationPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "TechnologyRecommendation";
    objects: {
        currentTechnology: Prisma.$TechnologyPayload<ExtArgs>;
        recommendedTechnology: Prisma.$TechnologyPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        currentTechnologyId: string;
        recommendedTechnologyId: string;
        rationale: string | null;
        confidenceScore: number | null;
        status: $Enums.RecommendationStatus;
        createdAt: Date;
        resolvedAt: Date | null;
    }, ExtArgs["result"]["technologyRecommendation"]>;
    composites: {};
};
export type TechnologyRecommendationGetPayload<S extends boolean | null | undefined | TechnologyRecommendationDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload, S>;
export type TechnologyRecommendationCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<TechnologyRecommendationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: TechnologyRecommendationCountAggregateInputType | true;
};
export interface TechnologyRecommendationDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['TechnologyRecommendation'];
        meta: {
            name: 'TechnologyRecommendation';
        };
    };
    findUnique<T extends TechnologyRecommendationFindUniqueArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationFindUniqueArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends TechnologyRecommendationFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends TechnologyRecommendationFindFirstArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationFindFirstArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends TechnologyRecommendationFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends TechnologyRecommendationFindManyArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends TechnologyRecommendationCreateArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationCreateArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends TechnologyRecommendationCreateManyArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends TechnologyRecommendationCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends TechnologyRecommendationDeleteArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationDeleteArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends TechnologyRecommendationUpdateArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationUpdateArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends TechnologyRecommendationDeleteManyArgs>(args?: Prisma.SelectSubset<T, TechnologyRecommendationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends TechnologyRecommendationUpdateManyArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends TechnologyRecommendationUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends TechnologyRecommendationUpsertArgs>(args: Prisma.SelectSubset<T, TechnologyRecommendationUpsertArgs<ExtArgs>>): Prisma.Prisma__TechnologyRecommendationClient<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends TechnologyRecommendationCountArgs>(args?: Prisma.Subset<T, TechnologyRecommendationCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], TechnologyRecommendationCountAggregateOutputType> : number>;
    aggregate<T extends TechnologyRecommendationAggregateArgs>(args: Prisma.Subset<T, TechnologyRecommendationAggregateArgs>): Prisma.PrismaPromise<GetTechnologyRecommendationAggregateType<T>>;
    groupBy<T extends TechnologyRecommendationGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: TechnologyRecommendationGroupByArgs['orderBy'];
    } : {
        orderBy?: TechnologyRecommendationGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, TechnologyRecommendationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetTechnologyRecommendationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: TechnologyRecommendationFieldRefs;
}
export interface Prisma__TechnologyRecommendationClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    currentTechnology<T extends Prisma.TechnologyDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.TechnologyDefaultArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    recommendedTechnology<T extends Prisma.TechnologyDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.TechnologyDefaultArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface TechnologyRecommendationFieldRefs {
    readonly id: Prisma.FieldRef<"TechnologyRecommendation", 'String'>;
    readonly currentTechnologyId: Prisma.FieldRef<"TechnologyRecommendation", 'String'>;
    readonly recommendedTechnologyId: Prisma.FieldRef<"TechnologyRecommendation", 'String'>;
    readonly rationale: Prisma.FieldRef<"TechnologyRecommendation", 'String'>;
    readonly confidenceScore: Prisma.FieldRef<"TechnologyRecommendation", 'Float'>;
    readonly status: Prisma.FieldRef<"TechnologyRecommendation", 'RecommendationStatus'>;
    readonly createdAt: Prisma.FieldRef<"TechnologyRecommendation", 'DateTime'>;
    readonly resolvedAt: Prisma.FieldRef<"TechnologyRecommendation", 'DateTime'>;
}
export type TechnologyRecommendationFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
};
export type TechnologyRecommendationFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
};
export type TechnologyRecommendationFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where?: Prisma.TechnologyRecommendationWhereInput;
    orderBy?: Prisma.TechnologyRecommendationOrderByWithRelationInput | Prisma.TechnologyRecommendationOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyRecommendationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyRecommendationScalarFieldEnum | Prisma.TechnologyRecommendationScalarFieldEnum[];
};
export type TechnologyRecommendationFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where?: Prisma.TechnologyRecommendationWhereInput;
    orderBy?: Prisma.TechnologyRecommendationOrderByWithRelationInput | Prisma.TechnologyRecommendationOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyRecommendationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyRecommendationScalarFieldEnum | Prisma.TechnologyRecommendationScalarFieldEnum[];
};
export type TechnologyRecommendationFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where?: Prisma.TechnologyRecommendationWhereInput;
    orderBy?: Prisma.TechnologyRecommendationOrderByWithRelationInput | Prisma.TechnologyRecommendationOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyRecommendationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyRecommendationScalarFieldEnum | Prisma.TechnologyRecommendationScalarFieldEnum[];
};
export type TechnologyRecommendationCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyRecommendationCreateInput, Prisma.TechnologyRecommendationUncheckedCreateInput>;
};
export type TechnologyRecommendationCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.TechnologyRecommendationCreateManyInput | Prisma.TechnologyRecommendationCreateManyInput[];
    skipDuplicates?: boolean;
};
export type TechnologyRecommendationCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    data: Prisma.TechnologyRecommendationCreateManyInput | Prisma.TechnologyRecommendationCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.TechnologyRecommendationIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type TechnologyRecommendationUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateInput, Prisma.TechnologyRecommendationUncheckedUpdateInput>;
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
};
export type TechnologyRecommendationUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateManyMutationInput, Prisma.TechnologyRecommendationUncheckedUpdateManyInput>;
    where?: Prisma.TechnologyRecommendationWhereInput;
    limit?: number;
};
export type TechnologyRecommendationUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyRecommendationUpdateManyMutationInput, Prisma.TechnologyRecommendationUncheckedUpdateManyInput>;
    where?: Prisma.TechnologyRecommendationWhereInput;
    limit?: number;
    include?: Prisma.TechnologyRecommendationIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type TechnologyRecommendationUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyRecommendationCreateInput, Prisma.TechnologyRecommendationUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.TechnologyRecommendationUpdateInput, Prisma.TechnologyRecommendationUncheckedUpdateInput>;
};
export type TechnologyRecommendationDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
    where: Prisma.TechnologyRecommendationWhereUniqueInput;
};
export type TechnologyRecommendationDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyRecommendationWhereInput;
    limit?: number;
};
export type TechnologyRecommendationDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyRecommendationSelect<ExtArgs> | null;
    omit?: Prisma.TechnologyRecommendationOmit<ExtArgs> | null;
    include?: Prisma.TechnologyRecommendationInclude<ExtArgs> | null;
};
