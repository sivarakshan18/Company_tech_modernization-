import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type FeatureModel = runtime.Types.Result.DefaultSelection<Prisma.$FeaturePayload>;
export type AggregateFeature = {
    _count: FeatureCountAggregateOutputType | null;
    _min: FeatureMinAggregateOutputType | null;
    _max: FeatureMaxAggregateOutputType | null;
};
export type FeatureMinAggregateOutputType = {
    id: string | null;
    name: string | null;
    slug: string | null;
    description: string | null;
    docUrl: string | null;
    reusabilityStatus: $Enums.FeatureReusability | null;
    projectId: string | null;
    ownerEmployeeId: string | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type FeatureMaxAggregateOutputType = {
    id: string | null;
    name: string | null;
    slug: string | null;
    description: string | null;
    docUrl: string | null;
    reusabilityStatus: $Enums.FeatureReusability | null;
    projectId: string | null;
    ownerEmployeeId: string | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type FeatureCountAggregateOutputType = {
    id: number;
    name: number;
    slug: number;
    description: number;
    docUrl: number;
    reusabilityStatus: number;
    projectId: number;
    ownerEmployeeId: number;
    deletedAt: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type FeatureMinAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    docUrl?: true;
    reusabilityStatus?: true;
    projectId?: true;
    ownerEmployeeId?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type FeatureMaxAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    docUrl?: true;
    reusabilityStatus?: true;
    projectId?: true;
    ownerEmployeeId?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type FeatureCountAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    docUrl?: true;
    reusabilityStatus?: true;
    projectId?: true;
    ownerEmployeeId?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type FeatureAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureWhereInput;
    orderBy?: Prisma.FeatureOrderByWithRelationInput | Prisma.FeatureOrderByWithRelationInput[];
    cursor?: Prisma.FeatureWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | FeatureCountAggregateInputType;
    _min?: FeatureMinAggregateInputType;
    _max?: FeatureMaxAggregateInputType;
};
export type GetFeatureAggregateType<T extends FeatureAggregateArgs> = {
    [P in keyof T & keyof AggregateFeature]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateFeature[P]> : Prisma.GetScalarType<T[P], AggregateFeature[P]>;
};
export type FeatureGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureWhereInput;
    orderBy?: Prisma.FeatureOrderByWithAggregationInput | Prisma.FeatureOrderByWithAggregationInput[];
    by: Prisma.FeatureScalarFieldEnum[] | Prisma.FeatureScalarFieldEnum;
    having?: Prisma.FeatureScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: FeatureCountAggregateInputType | true;
    _min?: FeatureMinAggregateInputType;
    _max?: FeatureMaxAggregateInputType;
};
export type FeatureGroupByOutputType = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    docUrl: string | null;
    reusabilityStatus: $Enums.FeatureReusability;
    projectId: string;
    ownerEmployeeId: string | null;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    _count: FeatureCountAggregateOutputType | null;
    _min: FeatureMinAggregateOutputType | null;
    _max: FeatureMaxAggregateOutputType | null;
};
export type GetFeatureGroupByPayload<T extends FeatureGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<FeatureGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof FeatureGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], FeatureGroupByOutputType[P]> : Prisma.GetScalarType<T[P], FeatureGroupByOutputType[P]>;
}>>;
export type FeatureWhereInput = {
    AND?: Prisma.FeatureWhereInput | Prisma.FeatureWhereInput[];
    OR?: Prisma.FeatureWhereInput[];
    NOT?: Prisma.FeatureWhereInput | Prisma.FeatureWhereInput[];
    id?: Prisma.StringFilter<"Feature"> | string;
    name?: Prisma.StringFilter<"Feature"> | string;
    slug?: Prisma.StringFilter<"Feature"> | string;
    description?: Prisma.StringNullableFilter<"Feature"> | string | null;
    docUrl?: Prisma.StringNullableFilter<"Feature"> | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFilter<"Feature"> | $Enums.FeatureReusability;
    projectId?: Prisma.StringFilter<"Feature"> | string;
    ownerEmployeeId?: Prisma.StringNullableFilter<"Feature"> | string | null;
    deletedAt?: Prisma.DateTimeNullableFilter<"Feature"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    ownerEmployee?: Prisma.XOR<Prisma.EmployeeNullableScalarRelationFilter, Prisma.EmployeeWhereInput> | null;
    technologies?: Prisma.FeatureTechnologyListRelationFilter;
};
export type FeatureOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    docUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    reusabilityStatus?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    ownerEmployeeId?: Prisma.SortOrderInput | Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    ownerEmployee?: Prisma.EmployeeOrderByWithRelationInput;
    technologies?: Prisma.FeatureTechnologyOrderByRelationAggregateInput;
};
export type FeatureWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    slug?: string;
    AND?: Prisma.FeatureWhereInput | Prisma.FeatureWhereInput[];
    OR?: Prisma.FeatureWhereInput[];
    NOT?: Prisma.FeatureWhereInput | Prisma.FeatureWhereInput[];
    name?: Prisma.StringFilter<"Feature"> | string;
    description?: Prisma.StringNullableFilter<"Feature"> | string | null;
    docUrl?: Prisma.StringNullableFilter<"Feature"> | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFilter<"Feature"> | $Enums.FeatureReusability;
    projectId?: Prisma.StringFilter<"Feature"> | string;
    ownerEmployeeId?: Prisma.StringNullableFilter<"Feature"> | string | null;
    deletedAt?: Prisma.DateTimeNullableFilter<"Feature"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    ownerEmployee?: Prisma.XOR<Prisma.EmployeeNullableScalarRelationFilter, Prisma.EmployeeWhereInput> | null;
    technologies?: Prisma.FeatureTechnologyListRelationFilter;
}, "id" | "slug">;
export type FeatureOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    docUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    reusabilityStatus?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    ownerEmployeeId?: Prisma.SortOrderInput | Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.FeatureCountOrderByAggregateInput;
    _max?: Prisma.FeatureMaxOrderByAggregateInput;
    _min?: Prisma.FeatureMinOrderByAggregateInput;
};
export type FeatureScalarWhereWithAggregatesInput = {
    AND?: Prisma.FeatureScalarWhereWithAggregatesInput | Prisma.FeatureScalarWhereWithAggregatesInput[];
    OR?: Prisma.FeatureScalarWhereWithAggregatesInput[];
    NOT?: Prisma.FeatureScalarWhereWithAggregatesInput | Prisma.FeatureScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Feature"> | string;
    name?: Prisma.StringWithAggregatesFilter<"Feature"> | string;
    slug?: Prisma.StringWithAggregatesFilter<"Feature"> | string;
    description?: Prisma.StringNullableWithAggregatesFilter<"Feature"> | string | null;
    docUrl?: Prisma.StringNullableWithAggregatesFilter<"Feature"> | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityWithAggregatesFilter<"Feature"> | $Enums.FeatureReusability;
    projectId?: Prisma.StringWithAggregatesFilter<"Feature"> | string;
    ownerEmployeeId?: Prisma.StringNullableWithAggregatesFilter<"Feature"> | string | null;
    deletedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"Feature"> | Date | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Feature"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Feature"> | Date | string;
};
export type FeatureCreateInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutFeaturesInput;
    ownerEmployee?: Prisma.EmployeeCreateNestedOneWithoutOwnedFeaturesInput;
    technologies?: Prisma.FeatureTechnologyCreateNestedManyWithoutFeatureInput;
};
export type FeatureUncheckedCreateInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    projectId: string;
    ownerEmployeeId?: string | null;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedCreateNestedManyWithoutFeatureInput;
};
export type FeatureUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutFeaturesNestedInput;
    ownerEmployee?: Prisma.EmployeeUpdateOneWithoutOwnedFeaturesNestedInput;
    technologies?: Prisma.FeatureTechnologyUpdateManyWithoutFeatureNestedInput;
};
export type FeatureUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    ownerEmployeeId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedUpdateManyWithoutFeatureNestedInput;
};
export type FeatureCreateManyInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    projectId: string;
    ownerEmployeeId?: string | null;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type FeatureUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    ownerEmployeeId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureListRelationFilter = {
    every?: Prisma.FeatureWhereInput;
    some?: Prisma.FeatureWhereInput;
    none?: Prisma.FeatureWhereInput;
};
export type FeatureOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type FeatureCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    docUrl?: Prisma.SortOrder;
    reusabilityStatus?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    ownerEmployeeId?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type FeatureMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    docUrl?: Prisma.SortOrder;
    reusabilityStatus?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    ownerEmployeeId?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type FeatureMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    docUrl?: Prisma.SortOrder;
    reusabilityStatus?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    ownerEmployeeId?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type FeatureScalarRelationFilter = {
    is?: Prisma.FeatureWhereInput;
    isNot?: Prisma.FeatureWhereInput;
};
export type FeatureCreateNestedManyWithoutOwnerEmployeeInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput> | Prisma.FeatureCreateWithoutOwnerEmployeeInput[] | Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput | Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput[];
    createMany?: Prisma.FeatureCreateManyOwnerEmployeeInputEnvelope;
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
};
export type FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput> | Prisma.FeatureCreateWithoutOwnerEmployeeInput[] | Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput | Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput[];
    createMany?: Prisma.FeatureCreateManyOwnerEmployeeInputEnvelope;
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
};
export type FeatureUpdateManyWithoutOwnerEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput> | Prisma.FeatureCreateWithoutOwnerEmployeeInput[] | Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput | Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput[];
    upsert?: Prisma.FeatureUpsertWithWhereUniqueWithoutOwnerEmployeeInput | Prisma.FeatureUpsertWithWhereUniqueWithoutOwnerEmployeeInput[];
    createMany?: Prisma.FeatureCreateManyOwnerEmployeeInputEnvelope;
    set?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    disconnect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    delete?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    update?: Prisma.FeatureUpdateWithWhereUniqueWithoutOwnerEmployeeInput | Prisma.FeatureUpdateWithWhereUniqueWithoutOwnerEmployeeInput[];
    updateMany?: Prisma.FeatureUpdateManyWithWhereWithoutOwnerEmployeeInput | Prisma.FeatureUpdateManyWithWhereWithoutOwnerEmployeeInput[];
    deleteMany?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
};
export type FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput> | Prisma.FeatureCreateWithoutOwnerEmployeeInput[] | Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput | Prisma.FeatureCreateOrConnectWithoutOwnerEmployeeInput[];
    upsert?: Prisma.FeatureUpsertWithWhereUniqueWithoutOwnerEmployeeInput | Prisma.FeatureUpsertWithWhereUniqueWithoutOwnerEmployeeInput[];
    createMany?: Prisma.FeatureCreateManyOwnerEmployeeInputEnvelope;
    set?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    disconnect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    delete?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    update?: Prisma.FeatureUpdateWithWhereUniqueWithoutOwnerEmployeeInput | Prisma.FeatureUpdateWithWhereUniqueWithoutOwnerEmployeeInput[];
    updateMany?: Prisma.FeatureUpdateManyWithWhereWithoutOwnerEmployeeInput | Prisma.FeatureUpdateManyWithWhereWithoutOwnerEmployeeInput[];
    deleteMany?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
};
export type FeatureCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput> | Prisma.FeatureCreateWithoutProjectInput[] | Prisma.FeatureUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutProjectInput | Prisma.FeatureCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.FeatureCreateManyProjectInputEnvelope;
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
};
export type FeatureUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput> | Prisma.FeatureCreateWithoutProjectInput[] | Prisma.FeatureUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutProjectInput | Prisma.FeatureCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.FeatureCreateManyProjectInputEnvelope;
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
};
export type FeatureUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput> | Prisma.FeatureCreateWithoutProjectInput[] | Prisma.FeatureUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutProjectInput | Prisma.FeatureCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.FeatureUpsertWithWhereUniqueWithoutProjectInput | Prisma.FeatureUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.FeatureCreateManyProjectInputEnvelope;
    set?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    disconnect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    delete?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    update?: Prisma.FeatureUpdateWithWhereUniqueWithoutProjectInput | Prisma.FeatureUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.FeatureUpdateManyWithWhereWithoutProjectInput | Prisma.FeatureUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
};
export type FeatureUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput> | Prisma.FeatureCreateWithoutProjectInput[] | Prisma.FeatureUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutProjectInput | Prisma.FeatureCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.FeatureUpsertWithWhereUniqueWithoutProjectInput | Prisma.FeatureUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.FeatureCreateManyProjectInputEnvelope;
    set?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    disconnect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    delete?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    connect?: Prisma.FeatureWhereUniqueInput | Prisma.FeatureWhereUniqueInput[];
    update?: Prisma.FeatureUpdateWithWhereUniqueWithoutProjectInput | Prisma.FeatureUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.FeatureUpdateManyWithWhereWithoutProjectInput | Prisma.FeatureUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
};
export type EnumFeatureReusabilityFieldUpdateOperationsInput = {
    set?: $Enums.FeatureReusability;
};
export type FeatureCreateNestedOneWithoutTechnologiesInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutTechnologiesInput, Prisma.FeatureUncheckedCreateWithoutTechnologiesInput>;
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutTechnologiesInput;
    connect?: Prisma.FeatureWhereUniqueInput;
};
export type FeatureUpdateOneRequiredWithoutTechnologiesNestedInput = {
    create?: Prisma.XOR<Prisma.FeatureCreateWithoutTechnologiesInput, Prisma.FeatureUncheckedCreateWithoutTechnologiesInput>;
    connectOrCreate?: Prisma.FeatureCreateOrConnectWithoutTechnologiesInput;
    upsert?: Prisma.FeatureUpsertWithoutTechnologiesInput;
    connect?: Prisma.FeatureWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.FeatureUpdateToOneWithWhereWithoutTechnologiesInput, Prisma.FeatureUpdateWithoutTechnologiesInput>, Prisma.FeatureUncheckedUpdateWithoutTechnologiesInput>;
};
export type FeatureCreateWithoutOwnerEmployeeInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutFeaturesInput;
    technologies?: Prisma.FeatureTechnologyCreateNestedManyWithoutFeatureInput;
};
export type FeatureUncheckedCreateWithoutOwnerEmployeeInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    projectId: string;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedCreateNestedManyWithoutFeatureInput;
};
export type FeatureCreateOrConnectWithoutOwnerEmployeeInput = {
    where: Prisma.FeatureWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput>;
};
export type FeatureCreateManyOwnerEmployeeInputEnvelope = {
    data: Prisma.FeatureCreateManyOwnerEmployeeInput | Prisma.FeatureCreateManyOwnerEmployeeInput[];
    skipDuplicates?: boolean;
};
export type FeatureUpsertWithWhereUniqueWithoutOwnerEmployeeInput = {
    where: Prisma.FeatureWhereUniqueInput;
    update: Prisma.XOR<Prisma.FeatureUpdateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedUpdateWithoutOwnerEmployeeInput>;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedCreateWithoutOwnerEmployeeInput>;
};
export type FeatureUpdateWithWhereUniqueWithoutOwnerEmployeeInput = {
    where: Prisma.FeatureWhereUniqueInput;
    data: Prisma.XOR<Prisma.FeatureUpdateWithoutOwnerEmployeeInput, Prisma.FeatureUncheckedUpdateWithoutOwnerEmployeeInput>;
};
export type FeatureUpdateManyWithWhereWithoutOwnerEmployeeInput = {
    where: Prisma.FeatureScalarWhereInput;
    data: Prisma.XOR<Prisma.FeatureUpdateManyMutationInput, Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeInput>;
};
export type FeatureScalarWhereInput = {
    AND?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
    OR?: Prisma.FeatureScalarWhereInput[];
    NOT?: Prisma.FeatureScalarWhereInput | Prisma.FeatureScalarWhereInput[];
    id?: Prisma.StringFilter<"Feature"> | string;
    name?: Prisma.StringFilter<"Feature"> | string;
    slug?: Prisma.StringFilter<"Feature"> | string;
    description?: Prisma.StringNullableFilter<"Feature"> | string | null;
    docUrl?: Prisma.StringNullableFilter<"Feature"> | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFilter<"Feature"> | $Enums.FeatureReusability;
    projectId?: Prisma.StringFilter<"Feature"> | string;
    ownerEmployeeId?: Prisma.StringNullableFilter<"Feature"> | string | null;
    deletedAt?: Prisma.DateTimeNullableFilter<"Feature"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Feature"> | Date | string;
};
export type FeatureCreateWithoutProjectInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    ownerEmployee?: Prisma.EmployeeCreateNestedOneWithoutOwnedFeaturesInput;
    technologies?: Prisma.FeatureTechnologyCreateNestedManyWithoutFeatureInput;
};
export type FeatureUncheckedCreateWithoutProjectInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    ownerEmployeeId?: string | null;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedCreateNestedManyWithoutFeatureInput;
};
export type FeatureCreateOrConnectWithoutProjectInput = {
    where: Prisma.FeatureWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput>;
};
export type FeatureCreateManyProjectInputEnvelope = {
    data: Prisma.FeatureCreateManyProjectInput | Prisma.FeatureCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type FeatureUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.FeatureWhereUniqueInput;
    update: Prisma.XOR<Prisma.FeatureUpdateWithoutProjectInput, Prisma.FeatureUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutProjectInput, Prisma.FeatureUncheckedCreateWithoutProjectInput>;
};
export type FeatureUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.FeatureWhereUniqueInput;
    data: Prisma.XOR<Prisma.FeatureUpdateWithoutProjectInput, Prisma.FeatureUncheckedUpdateWithoutProjectInput>;
};
export type FeatureUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.FeatureScalarWhereInput;
    data: Prisma.XOR<Prisma.FeatureUpdateManyMutationInput, Prisma.FeatureUncheckedUpdateManyWithoutProjectInput>;
};
export type FeatureCreateWithoutTechnologiesInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutFeaturesInput;
    ownerEmployee?: Prisma.EmployeeCreateNestedOneWithoutOwnedFeaturesInput;
};
export type FeatureUncheckedCreateWithoutTechnologiesInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    projectId: string;
    ownerEmployeeId?: string | null;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type FeatureCreateOrConnectWithoutTechnologiesInput = {
    where: Prisma.FeatureWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutTechnologiesInput, Prisma.FeatureUncheckedCreateWithoutTechnologiesInput>;
};
export type FeatureUpsertWithoutTechnologiesInput = {
    update: Prisma.XOR<Prisma.FeatureUpdateWithoutTechnologiesInput, Prisma.FeatureUncheckedUpdateWithoutTechnologiesInput>;
    create: Prisma.XOR<Prisma.FeatureCreateWithoutTechnologiesInput, Prisma.FeatureUncheckedCreateWithoutTechnologiesInput>;
    where?: Prisma.FeatureWhereInput;
};
export type FeatureUpdateToOneWithWhereWithoutTechnologiesInput = {
    where?: Prisma.FeatureWhereInput;
    data: Prisma.XOR<Prisma.FeatureUpdateWithoutTechnologiesInput, Prisma.FeatureUncheckedUpdateWithoutTechnologiesInput>;
};
export type FeatureUpdateWithoutTechnologiesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutFeaturesNestedInput;
    ownerEmployee?: Prisma.EmployeeUpdateOneWithoutOwnedFeaturesNestedInput;
};
export type FeatureUncheckedUpdateWithoutTechnologiesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    ownerEmployeeId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureCreateManyOwnerEmployeeInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    projectId: string;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type FeatureUpdateWithoutOwnerEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutFeaturesNestedInput;
    technologies?: Prisma.FeatureTechnologyUpdateManyWithoutFeatureNestedInput;
};
export type FeatureUncheckedUpdateWithoutOwnerEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedUpdateManyWithoutFeatureNestedInput;
};
export type FeatureUncheckedUpdateManyWithoutOwnerEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureCreateManyProjectInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    docUrl?: string | null;
    reusabilityStatus?: $Enums.FeatureReusability;
    ownerEmployeeId?: string | null;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type FeatureUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    ownerEmployee?: Prisma.EmployeeUpdateOneWithoutOwnedFeaturesNestedInput;
    technologies?: Prisma.FeatureTechnologyUpdateManyWithoutFeatureNestedInput;
};
export type FeatureUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    ownerEmployeeId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    technologies?: Prisma.FeatureTechnologyUncheckedUpdateManyWithoutFeatureNestedInput;
};
export type FeatureUncheckedUpdateManyWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    docUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    reusabilityStatus?: Prisma.EnumFeatureReusabilityFieldUpdateOperationsInput | $Enums.FeatureReusability;
    ownerEmployeeId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type FeatureCountOutputType = {
    technologies: number;
};
export type FeatureCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    technologies?: boolean | FeatureCountOutputTypeCountTechnologiesArgs;
};
export type FeatureCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureCountOutputTypeSelect<ExtArgs> | null;
};
export type FeatureCountOutputTypeCountTechnologiesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureTechnologyWhereInput;
};
export type FeatureSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    docUrl?: boolean;
    reusabilityStatus?: boolean;
    projectId?: boolean;
    ownerEmployeeId?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
    technologies?: boolean | Prisma.Feature$technologiesArgs<ExtArgs>;
    _count?: boolean | Prisma.FeatureCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["feature"]>;
export type FeatureSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    docUrl?: boolean;
    reusabilityStatus?: boolean;
    projectId?: boolean;
    ownerEmployeeId?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
}, ExtArgs["result"]["feature"]>;
export type FeatureSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    docUrl?: boolean;
    reusabilityStatus?: boolean;
    projectId?: boolean;
    ownerEmployeeId?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
}, ExtArgs["result"]["feature"]>;
export type FeatureSelectScalar = {
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    docUrl?: boolean;
    reusabilityStatus?: boolean;
    projectId?: boolean;
    ownerEmployeeId?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type FeatureOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "name" | "slug" | "description" | "docUrl" | "reusabilityStatus" | "projectId" | "ownerEmployeeId" | "deletedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["feature"]>;
export type FeatureInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
    technologies?: boolean | Prisma.Feature$technologiesArgs<ExtArgs>;
    _count?: boolean | Prisma.FeatureCountOutputTypeDefaultArgs<ExtArgs>;
};
export type FeatureIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
};
export type FeatureIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    ownerEmployee?: boolean | Prisma.Feature$ownerEmployeeArgs<ExtArgs>;
};
export type $FeaturePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Feature";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        ownerEmployee: Prisma.$EmployeePayload<ExtArgs> | null;
        technologies: Prisma.$FeatureTechnologyPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        docUrl: string | null;
        reusabilityStatus: $Enums.FeatureReusability;
        projectId: string;
        ownerEmployeeId: string | null;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["feature"]>;
    composites: {};
};
export type FeatureGetPayload<S extends boolean | null | undefined | FeatureDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$FeaturePayload, S>;
export type FeatureCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<FeatureFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: FeatureCountAggregateInputType | true;
};
export interface FeatureDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Feature'];
        meta: {
            name: 'Feature';
        };
    };
    findUnique<T extends FeatureFindUniqueArgs>(args: Prisma.SelectSubset<T, FeatureFindUniqueArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends FeatureFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, FeatureFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends FeatureFindFirstArgs>(args?: Prisma.SelectSubset<T, FeatureFindFirstArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends FeatureFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, FeatureFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends FeatureFindManyArgs>(args?: Prisma.SelectSubset<T, FeatureFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends FeatureCreateArgs>(args: Prisma.SelectSubset<T, FeatureCreateArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends FeatureCreateManyArgs>(args?: Prisma.SelectSubset<T, FeatureCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends FeatureCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, FeatureCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends FeatureDeleteArgs>(args: Prisma.SelectSubset<T, FeatureDeleteArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends FeatureUpdateArgs>(args: Prisma.SelectSubset<T, FeatureUpdateArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends FeatureDeleteManyArgs>(args?: Prisma.SelectSubset<T, FeatureDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends FeatureUpdateManyArgs>(args: Prisma.SelectSubset<T, FeatureUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends FeatureUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, FeatureUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends FeatureUpsertArgs>(args: Prisma.SelectSubset<T, FeatureUpsertArgs<ExtArgs>>): Prisma.Prisma__FeatureClient<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends FeatureCountArgs>(args?: Prisma.Subset<T, FeatureCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], FeatureCountAggregateOutputType> : number>;
    aggregate<T extends FeatureAggregateArgs>(args: Prisma.Subset<T, FeatureAggregateArgs>): Prisma.PrismaPromise<GetFeatureAggregateType<T>>;
    groupBy<T extends FeatureGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: FeatureGroupByArgs['orderBy'];
    } : {
        orderBy?: FeatureGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, FeatureGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetFeatureGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: FeatureFieldRefs;
}
export interface Prisma__FeatureClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    ownerEmployee<T extends Prisma.Feature$ownerEmployeeArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Feature$ownerEmployeeArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    technologies<T extends Prisma.Feature$technologiesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Feature$technologiesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeatureTechnologyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface FeatureFieldRefs {
    readonly id: Prisma.FieldRef<"Feature", 'String'>;
    readonly name: Prisma.FieldRef<"Feature", 'String'>;
    readonly slug: Prisma.FieldRef<"Feature", 'String'>;
    readonly description: Prisma.FieldRef<"Feature", 'String'>;
    readonly docUrl: Prisma.FieldRef<"Feature", 'String'>;
    readonly reusabilityStatus: Prisma.FieldRef<"Feature", 'FeatureReusability'>;
    readonly projectId: Prisma.FieldRef<"Feature", 'String'>;
    readonly ownerEmployeeId: Prisma.FieldRef<"Feature", 'String'>;
    readonly deletedAt: Prisma.FieldRef<"Feature", 'DateTime'>;
    readonly createdAt: Prisma.FieldRef<"Feature", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Feature", 'DateTime'>;
}
export type FeatureFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where: Prisma.FeatureWhereUniqueInput;
};
export type FeatureFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where: Prisma.FeatureWhereUniqueInput;
};
export type FeatureFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where?: Prisma.FeatureWhereInput;
    orderBy?: Prisma.FeatureOrderByWithRelationInput | Prisma.FeatureOrderByWithRelationInput[];
    cursor?: Prisma.FeatureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureScalarFieldEnum | Prisma.FeatureScalarFieldEnum[];
};
export type FeatureFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where?: Prisma.FeatureWhereInput;
    orderBy?: Prisma.FeatureOrderByWithRelationInput | Prisma.FeatureOrderByWithRelationInput[];
    cursor?: Prisma.FeatureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureScalarFieldEnum | Prisma.FeatureScalarFieldEnum[];
};
export type FeatureFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where?: Prisma.FeatureWhereInput;
    orderBy?: Prisma.FeatureOrderByWithRelationInput | Prisma.FeatureOrderByWithRelationInput[];
    cursor?: Prisma.FeatureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.FeatureScalarFieldEnum | Prisma.FeatureScalarFieldEnum[];
};
export type FeatureCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureCreateInput, Prisma.FeatureUncheckedCreateInput>;
};
export type FeatureCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.FeatureCreateManyInput | Prisma.FeatureCreateManyInput[];
    skipDuplicates?: boolean;
};
export type FeatureCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    data: Prisma.FeatureCreateManyInput | Prisma.FeatureCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.FeatureIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type FeatureUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureUpdateInput, Prisma.FeatureUncheckedUpdateInput>;
    where: Prisma.FeatureWhereUniqueInput;
};
export type FeatureUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.FeatureUpdateManyMutationInput, Prisma.FeatureUncheckedUpdateManyInput>;
    where?: Prisma.FeatureWhereInput;
    limit?: number;
};
export type FeatureUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.FeatureUpdateManyMutationInput, Prisma.FeatureUncheckedUpdateManyInput>;
    where?: Prisma.FeatureWhereInput;
    limit?: number;
    include?: Prisma.FeatureIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type FeatureUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where: Prisma.FeatureWhereUniqueInput;
    create: Prisma.XOR<Prisma.FeatureCreateInput, Prisma.FeatureUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.FeatureUpdateInput, Prisma.FeatureUncheckedUpdateInput>;
};
export type FeatureDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
    where: Prisma.FeatureWhereUniqueInput;
};
export type FeatureDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureWhereInput;
    limit?: number;
};
export type Feature$ownerEmployeeArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where?: Prisma.EmployeeWhereInput;
};
export type Feature$technologiesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type FeatureDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FeatureSelect<ExtArgs> | null;
    omit?: Prisma.FeatureOmit<ExtArgs> | null;
    include?: Prisma.FeatureInclude<ExtArgs> | null;
};
