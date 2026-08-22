import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type TechnologyModel = runtime.Types.Result.DefaultSelection<Prisma.$TechnologyPayload>;
export type AggregateTechnology = {
    _count: TechnologyCountAggregateOutputType | null;
    _avg: TechnologyAvgAggregateOutputType | null;
    _sum: TechnologySumAggregateOutputType | null;
    _min: TechnologyMinAggregateOutputType | null;
    _max: TechnologyMaxAggregateOutputType | null;
};
export type TechnologyAvgAggregateOutputType = {
    modernizationScore: number | null;
    healthPct: number | null;
    securityRating: number | null;
    reliabilityScore: number | null;
};
export type TechnologySumAggregateOutputType = {
    modernizationScore: number | null;
    healthPct: number | null;
    securityRating: number | null;
    reliabilityScore: number | null;
};
export type TechnologyMinAggregateOutputType = {
    id: string | null;
    name: string | null;
    version: string | null;
    category: $Enums.TechCategory | null;
    logoUrl: string | null;
    isModern: boolean | null;
    modernizationScore: number | null;
    healthPct: number | null;
    lifecycleState: $Enums.TechLifecycleState | null;
    securityRating: number | null;
    reliabilityScore: number | null;
    modernizationReadiness: $Enums.ModernizationReadiness | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type TechnologyMaxAggregateOutputType = {
    id: string | null;
    name: string | null;
    version: string | null;
    category: $Enums.TechCategory | null;
    logoUrl: string | null;
    isModern: boolean | null;
    modernizationScore: number | null;
    healthPct: number | null;
    lifecycleState: $Enums.TechLifecycleState | null;
    securityRating: number | null;
    reliabilityScore: number | null;
    modernizationReadiness: $Enums.ModernizationReadiness | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type TechnologyCountAggregateOutputType = {
    id: number;
    name: number;
    version: number;
    category: number;
    logoUrl: number;
    isModern: number;
    modernizationScore: number;
    healthPct: number;
    lifecycleState: number;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: number;
    deletedAt: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type TechnologyAvgAggregateInputType = {
    modernizationScore?: true;
    healthPct?: true;
    securityRating?: true;
    reliabilityScore?: true;
};
export type TechnologySumAggregateInputType = {
    modernizationScore?: true;
    healthPct?: true;
    securityRating?: true;
    reliabilityScore?: true;
};
export type TechnologyMinAggregateInputType = {
    id?: true;
    name?: true;
    version?: true;
    category?: true;
    logoUrl?: true;
    isModern?: true;
    modernizationScore?: true;
    healthPct?: true;
    lifecycleState?: true;
    securityRating?: true;
    reliabilityScore?: true;
    modernizationReadiness?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type TechnologyMaxAggregateInputType = {
    id?: true;
    name?: true;
    version?: true;
    category?: true;
    logoUrl?: true;
    isModern?: true;
    modernizationScore?: true;
    healthPct?: true;
    lifecycleState?: true;
    securityRating?: true;
    reliabilityScore?: true;
    modernizationReadiness?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type TechnologyCountAggregateInputType = {
    id?: true;
    name?: true;
    version?: true;
    category?: true;
    logoUrl?: true;
    isModern?: true;
    modernizationScore?: true;
    healthPct?: true;
    lifecycleState?: true;
    securityRating?: true;
    reliabilityScore?: true;
    modernizationReadiness?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type TechnologyAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyWhereInput;
    orderBy?: Prisma.TechnologyOrderByWithRelationInput | Prisma.TechnologyOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | TechnologyCountAggregateInputType;
    _avg?: TechnologyAvgAggregateInputType;
    _sum?: TechnologySumAggregateInputType;
    _min?: TechnologyMinAggregateInputType;
    _max?: TechnologyMaxAggregateInputType;
};
export type GetTechnologyAggregateType<T extends TechnologyAggregateArgs> = {
    [P in keyof T & keyof AggregateTechnology]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateTechnology[P]> : Prisma.GetScalarType<T[P], AggregateTechnology[P]>;
};
export type TechnologyGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyWhereInput;
    orderBy?: Prisma.TechnologyOrderByWithAggregationInput | Prisma.TechnologyOrderByWithAggregationInput[];
    by: Prisma.TechnologyScalarFieldEnum[] | Prisma.TechnologyScalarFieldEnum;
    having?: Prisma.TechnologyScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: TechnologyCountAggregateInputType | true;
    _avg?: TechnologyAvgAggregateInputType;
    _sum?: TechnologySumAggregateInputType;
    _min?: TechnologyMinAggregateInputType;
    _max?: TechnologyMaxAggregateInputType;
};
export type TechnologyGroupByOutputType = {
    id: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl: string | null;
    isModern: boolean;
    modernizationScore: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    _count: TechnologyCountAggregateOutputType | null;
    _avg: TechnologyAvgAggregateOutputType | null;
    _sum: TechnologySumAggregateOutputType | null;
    _min: TechnologyMinAggregateOutputType | null;
    _max: TechnologyMaxAggregateOutputType | null;
};
export type GetTechnologyGroupByPayload<T extends TechnologyGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<TechnologyGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof TechnologyGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], TechnologyGroupByOutputType[P]> : Prisma.GetScalarType<T[P], TechnologyGroupByOutputType[P]>;
}>>;
export type TechnologyWhereInput = {
    AND?: Prisma.TechnologyWhereInput | Prisma.TechnologyWhereInput[];
    OR?: Prisma.TechnologyWhereInput[];
    NOT?: Prisma.TechnologyWhereInput | Prisma.TechnologyWhereInput[];
    id?: Prisma.StringFilter<"Technology"> | string;
    name?: Prisma.StringFilter<"Technology"> | string;
    version?: Prisma.StringFilter<"Technology"> | string;
    category?: Prisma.EnumTechCategoryFilter<"Technology"> | $Enums.TechCategory;
    logoUrl?: Prisma.StringNullableFilter<"Technology"> | string | null;
    isModern?: Prisma.BoolFilter<"Technology"> | boolean;
    modernizationScore?: Prisma.FloatFilter<"Technology"> | number;
    healthPct?: Prisma.FloatFilter<"Technology"> | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFilter<"Technology"> | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFilter<"Technology"> | number;
    reliabilityScore?: Prisma.FloatFilter<"Technology"> | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFilter<"Technology"> | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.DateTimeNullableFilter<"Technology"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Technology"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Technology"> | Date | string;
    projects?: Prisma.ProjectTechnologyListRelationFilter;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationListRelationFilter;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationListRelationFilter;
};
export type TechnologyOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    version?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    logoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    isModern?: Prisma.SortOrder;
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    lifecycleState?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
    modernizationReadiness?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    projects?: Prisma.ProjectTechnologyOrderByRelationAggregateInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationOrderByRelationAggregateInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationOrderByRelationAggregateInput;
};
export type TechnologyWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    name_version?: Prisma.TechnologyNameVersionCompoundUniqueInput;
    AND?: Prisma.TechnologyWhereInput | Prisma.TechnologyWhereInput[];
    OR?: Prisma.TechnologyWhereInput[];
    NOT?: Prisma.TechnologyWhereInput | Prisma.TechnologyWhereInput[];
    name?: Prisma.StringFilter<"Technology"> | string;
    version?: Prisma.StringFilter<"Technology"> | string;
    category?: Prisma.EnumTechCategoryFilter<"Technology"> | $Enums.TechCategory;
    logoUrl?: Prisma.StringNullableFilter<"Technology"> | string | null;
    isModern?: Prisma.BoolFilter<"Technology"> | boolean;
    modernizationScore?: Prisma.FloatFilter<"Technology"> | number;
    healthPct?: Prisma.FloatFilter<"Technology"> | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFilter<"Technology"> | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFilter<"Technology"> | number;
    reliabilityScore?: Prisma.FloatFilter<"Technology"> | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFilter<"Technology"> | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.DateTimeNullableFilter<"Technology"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Technology"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Technology"> | Date | string;
    projects?: Prisma.ProjectTechnologyListRelationFilter;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationListRelationFilter;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationListRelationFilter;
}, "id" | "name_version">;
export type TechnologyOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    version?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    logoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    isModern?: Prisma.SortOrder;
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    lifecycleState?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
    modernizationReadiness?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.TechnologyCountOrderByAggregateInput;
    _avg?: Prisma.TechnologyAvgOrderByAggregateInput;
    _max?: Prisma.TechnologyMaxOrderByAggregateInput;
    _min?: Prisma.TechnologyMinOrderByAggregateInput;
    _sum?: Prisma.TechnologySumOrderByAggregateInput;
};
export type TechnologyScalarWhereWithAggregatesInput = {
    AND?: Prisma.TechnologyScalarWhereWithAggregatesInput | Prisma.TechnologyScalarWhereWithAggregatesInput[];
    OR?: Prisma.TechnologyScalarWhereWithAggregatesInput[];
    NOT?: Prisma.TechnologyScalarWhereWithAggregatesInput | Prisma.TechnologyScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Technology"> | string;
    name?: Prisma.StringWithAggregatesFilter<"Technology"> | string;
    version?: Prisma.StringWithAggregatesFilter<"Technology"> | string;
    category?: Prisma.EnumTechCategoryWithAggregatesFilter<"Technology"> | $Enums.TechCategory;
    logoUrl?: Prisma.StringNullableWithAggregatesFilter<"Technology"> | string | null;
    isModern?: Prisma.BoolWithAggregatesFilter<"Technology"> | boolean;
    modernizationScore?: Prisma.FloatWithAggregatesFilter<"Technology"> | number;
    healthPct?: Prisma.FloatWithAggregatesFilter<"Technology"> | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateWithAggregatesFilter<"Technology"> | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatWithAggregatesFilter<"Technology"> | number;
    reliabilityScore?: Prisma.FloatWithAggregatesFilter<"Technology"> | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessWithAggregatesFilter<"Technology"> | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"Technology"> | Date | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Technology"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Technology"> | Date | string;
};
export type TechnologyCreateInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyCreateNestedManyWithoutTechnologyInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationCreateNestedManyWithoutCurrentTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyUncheckedCreateInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedCreateNestedManyWithoutTechnologyInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutCurrentTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUpdateManyWithoutCurrentTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyCreateManyInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type TechnologyUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type TechnologyUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type TechnologyNameVersionCompoundUniqueInput = {
    name: string;
    version: string;
};
export type TechnologyCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    version?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    logoUrl?: Prisma.SortOrder;
    isModern?: Prisma.SortOrder;
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    lifecycleState?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
    modernizationReadiness?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type TechnologyAvgOrderByAggregateInput = {
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
};
export type TechnologyMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    version?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    logoUrl?: Prisma.SortOrder;
    isModern?: Prisma.SortOrder;
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    lifecycleState?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
    modernizationReadiness?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type TechnologyMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    version?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    logoUrl?: Prisma.SortOrder;
    isModern?: Prisma.SortOrder;
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    lifecycleState?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
    modernizationReadiness?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type TechnologySumOrderByAggregateInput = {
    modernizationScore?: Prisma.SortOrder;
    healthPct?: Prisma.SortOrder;
    securityRating?: Prisma.SortOrder;
    reliabilityScore?: Prisma.SortOrder;
};
export type TechnologyScalarRelationFilter = {
    is?: Prisma.TechnologyWhereInput;
    isNot?: Prisma.TechnologyWhereInput;
};
export type EnumTechCategoryFieldUpdateOperationsInput = {
    set?: $Enums.TechCategory;
};
export type EnumTechLifecycleStateFieldUpdateOperationsInput = {
    set?: $Enums.TechLifecycleState;
};
export type EnumModernizationReadinessFieldUpdateOperationsInput = {
    set?: $Enums.ModernizationReadiness;
};
export type TechnologyCreateNestedOneWithoutRecommendationsAsCurrentInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsCurrentInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutRecommendationsAsCurrentInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyCreateNestedOneWithoutRecommendationsAsRecommendedInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsRecommendedInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutRecommendationsAsRecommendedInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyUpdateOneRequiredWithoutRecommendationsAsCurrentNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsCurrentInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutRecommendationsAsCurrentInput;
    upsert?: Prisma.TechnologyUpsertWithoutRecommendationsAsCurrentInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.TechnologyUpdateToOneWithWhereWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUpdateWithoutRecommendationsAsCurrentInput>, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsCurrentInput>;
};
export type TechnologyUpdateOneRequiredWithoutRecommendationsAsRecommendedNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsRecommendedInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutRecommendationsAsRecommendedInput;
    upsert?: Prisma.TechnologyUpsertWithoutRecommendationsAsRecommendedInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.TechnologyUpdateToOneWithWhereWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUpdateWithoutRecommendationsAsRecommendedInput>, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsRecommendedInput>;
};
export type TechnologyCreateNestedOneWithoutProjectsInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutProjectsInput, Prisma.TechnologyUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutProjectsInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyUpdateOneRequiredWithoutProjectsNestedInput = {
    create?: Prisma.XOR<Prisma.TechnologyCreateWithoutProjectsInput, Prisma.TechnologyUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.TechnologyCreateOrConnectWithoutProjectsInput;
    upsert?: Prisma.TechnologyUpsertWithoutProjectsInput;
    connect?: Prisma.TechnologyWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.TechnologyUpdateToOneWithWhereWithoutProjectsInput, Prisma.TechnologyUpdateWithoutProjectsInput>, Prisma.TechnologyUncheckedUpdateWithoutProjectsInput>;
};
export type TechnologyCreateWithoutRecommendationsAsCurrentInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyCreateNestedManyWithoutTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyUncheckedCreateWithoutRecommendationsAsCurrentInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedCreateNestedManyWithoutTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyCreateOrConnectWithoutRecommendationsAsCurrentInput = {
    where: Prisma.TechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsCurrentInput>;
};
export type TechnologyCreateWithoutRecommendationsAsRecommendedInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyCreateNestedManyWithoutTechnologyInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationCreateNestedManyWithoutCurrentTechnologyInput;
};
export type TechnologyUncheckedCreateWithoutRecommendationsAsRecommendedInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedCreateNestedManyWithoutTechnologyInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutCurrentTechnologyInput;
};
export type TechnologyCreateOrConnectWithoutRecommendationsAsRecommendedInput = {
    where: Prisma.TechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsRecommendedInput>;
};
export type TechnologyUpsertWithoutRecommendationsAsCurrentInput = {
    update: Prisma.XOR<Prisma.TechnologyUpdateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsCurrentInput>;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsCurrentInput>;
    where?: Prisma.TechnologyWhereInput;
};
export type TechnologyUpdateToOneWithWhereWithoutRecommendationsAsCurrentInput = {
    where?: Prisma.TechnologyWhereInput;
    data: Prisma.XOR<Prisma.TechnologyUpdateWithoutRecommendationsAsCurrentInput, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsCurrentInput>;
};
export type TechnologyUpdateWithoutRecommendationsAsCurrentInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyUncheckedUpdateWithoutRecommendationsAsCurrentInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyUpsertWithoutRecommendationsAsRecommendedInput = {
    update: Prisma.XOR<Prisma.TechnologyUpdateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsRecommendedInput>;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedCreateWithoutRecommendationsAsRecommendedInput>;
    where?: Prisma.TechnologyWhereInput;
};
export type TechnologyUpdateToOneWithWhereWithoutRecommendationsAsRecommendedInput = {
    where?: Prisma.TechnologyWhereInput;
    data: Prisma.XOR<Prisma.TechnologyUpdateWithoutRecommendationsAsRecommendedInput, Prisma.TechnologyUncheckedUpdateWithoutRecommendationsAsRecommendedInput>;
};
export type TechnologyUpdateWithoutRecommendationsAsRecommendedInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUpdateManyWithoutCurrentTechnologyNestedInput;
};
export type TechnologyUncheckedUpdateWithoutRecommendationsAsRecommendedInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectTechnologyUncheckedUpdateManyWithoutTechnologyNestedInput;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyNestedInput;
};
export type TechnologyCreateWithoutProjectsInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationCreateNestedManyWithoutCurrentTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyUncheckedCreateWithoutProjectsInput = {
    id?: string;
    name: string;
    version: string;
    category: $Enums.TechCategory;
    logoUrl?: string | null;
    isModern?: boolean;
    modernizationScore?: number;
    healthPct: number;
    lifecycleState: $Enums.TechLifecycleState;
    securityRating: number;
    reliabilityScore: number;
    modernizationReadiness: $Enums.ModernizationReadiness;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutCurrentTechnologyInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedCreateNestedManyWithoutRecommendedTechnologyInput;
};
export type TechnologyCreateOrConnectWithoutProjectsInput = {
    where: Prisma.TechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutProjectsInput, Prisma.TechnologyUncheckedCreateWithoutProjectsInput>;
};
export type TechnologyUpsertWithoutProjectsInput = {
    update: Prisma.XOR<Prisma.TechnologyUpdateWithoutProjectsInput, Prisma.TechnologyUncheckedUpdateWithoutProjectsInput>;
    create: Prisma.XOR<Prisma.TechnologyCreateWithoutProjectsInput, Prisma.TechnologyUncheckedCreateWithoutProjectsInput>;
    where?: Prisma.TechnologyWhereInput;
};
export type TechnologyUpdateToOneWithWhereWithoutProjectsInput = {
    where?: Prisma.TechnologyWhereInput;
    data: Prisma.XOR<Prisma.TechnologyUpdateWithoutProjectsInput, Prisma.TechnologyUncheckedUpdateWithoutProjectsInput>;
};
export type TechnologyUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUpdateManyWithoutCurrentTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyUncheckedUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    version?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumTechCategoryFieldUpdateOperationsInput | $Enums.TechCategory;
    logoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    isModern?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    modernizationScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    healthPct?: Prisma.FloatFieldUpdateOperationsInput | number;
    lifecycleState?: Prisma.EnumTechLifecycleStateFieldUpdateOperationsInput | $Enums.TechLifecycleState;
    securityRating?: Prisma.FloatFieldUpdateOperationsInput | number;
    reliabilityScore?: Prisma.FloatFieldUpdateOperationsInput | number;
    modernizationReadiness?: Prisma.EnumModernizationReadinessFieldUpdateOperationsInput | $Enums.ModernizationReadiness;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    recommendationsAsCurrent?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutCurrentTechnologyNestedInput;
    recommendationsAsRecommended?: Prisma.TechnologyRecommendationUncheckedUpdateManyWithoutRecommendedTechnologyNestedInput;
};
export type TechnologyCountOutputType = {
    projects: number;
    recommendationsAsCurrent: number;
    recommendationsAsRecommended: number;
};
export type TechnologyCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    projects?: boolean | TechnologyCountOutputTypeCountProjectsArgs;
    recommendationsAsCurrent?: boolean | TechnologyCountOutputTypeCountRecommendationsAsCurrentArgs;
    recommendationsAsRecommended?: boolean | TechnologyCountOutputTypeCountRecommendationsAsRecommendedArgs;
};
export type TechnologyCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologyCountOutputTypeSelect<ExtArgs> | null;
};
export type TechnologyCountOutputTypeCountProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectTechnologyWhereInput;
};
export type TechnologyCountOutputTypeCountRecommendationsAsCurrentArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyRecommendationWhereInput;
};
export type TechnologyCountOutputTypeCountRecommendationsAsRecommendedArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyRecommendationWhereInput;
};
export type TechnologySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    version?: boolean;
    category?: boolean;
    logoUrl?: boolean;
    isModern?: boolean;
    modernizationScore?: boolean;
    healthPct?: boolean;
    lifecycleState?: boolean;
    securityRating?: boolean;
    reliabilityScore?: boolean;
    modernizationReadiness?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    projects?: boolean | Prisma.Technology$projectsArgs<ExtArgs>;
    recommendationsAsCurrent?: boolean | Prisma.Technology$recommendationsAsCurrentArgs<ExtArgs>;
    recommendationsAsRecommended?: boolean | Prisma.Technology$recommendationsAsRecommendedArgs<ExtArgs>;
    _count?: boolean | Prisma.TechnologyCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["technology"]>;
export type TechnologySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    version?: boolean;
    category?: boolean;
    logoUrl?: boolean;
    isModern?: boolean;
    modernizationScore?: boolean;
    healthPct?: boolean;
    lifecycleState?: boolean;
    securityRating?: boolean;
    reliabilityScore?: boolean;
    modernizationReadiness?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["technology"]>;
export type TechnologySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    version?: boolean;
    category?: boolean;
    logoUrl?: boolean;
    isModern?: boolean;
    modernizationScore?: boolean;
    healthPct?: boolean;
    lifecycleState?: boolean;
    securityRating?: boolean;
    reliabilityScore?: boolean;
    modernizationReadiness?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["technology"]>;
export type TechnologySelectScalar = {
    id?: boolean;
    name?: boolean;
    version?: boolean;
    category?: boolean;
    logoUrl?: boolean;
    isModern?: boolean;
    modernizationScore?: boolean;
    healthPct?: boolean;
    lifecycleState?: boolean;
    securityRating?: boolean;
    reliabilityScore?: boolean;
    modernizationReadiness?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type TechnologyOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "name" | "version" | "category" | "logoUrl" | "isModern" | "modernizationScore" | "healthPct" | "lifecycleState" | "securityRating" | "reliabilityScore" | "modernizationReadiness" | "deletedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["technology"]>;
export type TechnologyInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    projects?: boolean | Prisma.Technology$projectsArgs<ExtArgs>;
    recommendationsAsCurrent?: boolean | Prisma.Technology$recommendationsAsCurrentArgs<ExtArgs>;
    recommendationsAsRecommended?: boolean | Prisma.Technology$recommendationsAsRecommendedArgs<ExtArgs>;
    _count?: boolean | Prisma.TechnologyCountOutputTypeDefaultArgs<ExtArgs>;
};
export type TechnologyIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type TechnologyIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $TechnologyPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Technology";
    objects: {
        projects: Prisma.$ProjectTechnologyPayload<ExtArgs>[];
        recommendationsAsCurrent: Prisma.$TechnologyRecommendationPayload<ExtArgs>[];
        recommendationsAsRecommended: Prisma.$TechnologyRecommendationPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        name: string;
        version: string;
        category: $Enums.TechCategory;
        logoUrl: string | null;
        isModern: boolean;
        modernizationScore: number;
        healthPct: number;
        lifecycleState: $Enums.TechLifecycleState;
        securityRating: number;
        reliabilityScore: number;
        modernizationReadiness: $Enums.ModernizationReadiness;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["technology"]>;
    composites: {};
};
export type TechnologyGetPayload<S extends boolean | null | undefined | TechnologyDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$TechnologyPayload, S>;
export type TechnologyCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<TechnologyFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: TechnologyCountAggregateInputType | true;
};
export interface TechnologyDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Technology'];
        meta: {
            name: 'Technology';
        };
    };
    findUnique<T extends TechnologyFindUniqueArgs>(args: Prisma.SelectSubset<T, TechnologyFindUniqueArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends TechnologyFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, TechnologyFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends TechnologyFindFirstArgs>(args?: Prisma.SelectSubset<T, TechnologyFindFirstArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends TechnologyFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, TechnologyFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends TechnologyFindManyArgs>(args?: Prisma.SelectSubset<T, TechnologyFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends TechnologyCreateArgs>(args: Prisma.SelectSubset<T, TechnologyCreateArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends TechnologyCreateManyArgs>(args?: Prisma.SelectSubset<T, TechnologyCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends TechnologyCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, TechnologyCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends TechnologyDeleteArgs>(args: Prisma.SelectSubset<T, TechnologyDeleteArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends TechnologyUpdateArgs>(args: Prisma.SelectSubset<T, TechnologyUpdateArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends TechnologyDeleteManyArgs>(args?: Prisma.SelectSubset<T, TechnologyDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends TechnologyUpdateManyArgs>(args: Prisma.SelectSubset<T, TechnologyUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends TechnologyUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, TechnologyUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends TechnologyUpsertArgs>(args: Prisma.SelectSubset<T, TechnologyUpsertArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends TechnologyCountArgs>(args?: Prisma.Subset<T, TechnologyCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], TechnologyCountAggregateOutputType> : number>;
    aggregate<T extends TechnologyAggregateArgs>(args: Prisma.Subset<T, TechnologyAggregateArgs>): Prisma.PrismaPromise<GetTechnologyAggregateType<T>>;
    groupBy<T extends TechnologyGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: TechnologyGroupByArgs['orderBy'];
    } : {
        orderBy?: TechnologyGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, TechnologyGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetTechnologyGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: TechnologyFieldRefs;
}
export interface Prisma__TechnologyClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    projects<T extends Prisma.Technology$projectsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Technology$projectsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    recommendationsAsCurrent<T extends Prisma.Technology$recommendationsAsCurrentArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Technology$recommendationsAsCurrentArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    recommendationsAsRecommended<T extends Prisma.Technology$recommendationsAsRecommendedArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Technology$recommendationsAsRecommendedArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$TechnologyRecommendationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface TechnologyFieldRefs {
    readonly id: Prisma.FieldRef<"Technology", 'String'>;
    readonly name: Prisma.FieldRef<"Technology", 'String'>;
    readonly version: Prisma.FieldRef<"Technology", 'String'>;
    readonly category: Prisma.FieldRef<"Technology", 'TechCategory'>;
    readonly logoUrl: Prisma.FieldRef<"Technology", 'String'>;
    readonly isModern: Prisma.FieldRef<"Technology", 'Boolean'>;
    readonly modernizationScore: Prisma.FieldRef<"Technology", 'Float'>;
    readonly healthPct: Prisma.FieldRef<"Technology", 'Float'>;
    readonly lifecycleState: Prisma.FieldRef<"Technology", 'TechLifecycleState'>;
    readonly securityRating: Prisma.FieldRef<"Technology", 'Float'>;
    readonly reliabilityScore: Prisma.FieldRef<"Technology", 'Float'>;
    readonly modernizationReadiness: Prisma.FieldRef<"Technology", 'ModernizationReadiness'>;
    readonly deletedAt: Prisma.FieldRef<"Technology", 'DateTime'>;
    readonly createdAt: Prisma.FieldRef<"Technology", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Technology", 'DateTime'>;
}
export type TechnologyFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where?: Prisma.TechnologyWhereInput;
    orderBy?: Prisma.TechnologyOrderByWithRelationInput | Prisma.TechnologyOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyScalarFieldEnum | Prisma.TechnologyScalarFieldEnum[];
};
export type TechnologyFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where?: Prisma.TechnologyWhereInput;
    orderBy?: Prisma.TechnologyOrderByWithRelationInput | Prisma.TechnologyOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyScalarFieldEnum | Prisma.TechnologyScalarFieldEnum[];
};
export type TechnologyFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where?: Prisma.TechnologyWhereInput;
    orderBy?: Prisma.TechnologyOrderByWithRelationInput | Prisma.TechnologyOrderByWithRelationInput[];
    cursor?: Prisma.TechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.TechnologyScalarFieldEnum | Prisma.TechnologyScalarFieldEnum[];
};
export type TechnologyCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyCreateInput, Prisma.TechnologyUncheckedCreateInput>;
};
export type TechnologyCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.TechnologyCreateManyInput | Prisma.TechnologyCreateManyInput[];
    skipDuplicates?: boolean;
};
export type TechnologyCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    data: Prisma.TechnologyCreateManyInput | Prisma.TechnologyCreateManyInput[];
    skipDuplicates?: boolean;
};
export type TechnologyUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyUpdateInput, Prisma.TechnologyUncheckedUpdateInput>;
    where: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.TechnologyUpdateManyMutationInput, Prisma.TechnologyUncheckedUpdateManyInput>;
    where?: Prisma.TechnologyWhereInput;
    limit?: number;
};
export type TechnologyUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.TechnologyUpdateManyMutationInput, Prisma.TechnologyUncheckedUpdateManyInput>;
    where?: Prisma.TechnologyWhereInput;
    limit?: number;
};
export type TechnologyUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where: Prisma.TechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.TechnologyCreateInput, Prisma.TechnologyUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.TechnologyUpdateInput, Prisma.TechnologyUncheckedUpdateInput>;
};
export type TechnologyDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
    where: Prisma.TechnologyWhereUniqueInput;
};
export type TechnologyDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.TechnologyWhereInput;
    limit?: number;
};
export type Technology$projectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    where?: Prisma.ProjectTechnologyWhereInput;
    orderBy?: Prisma.ProjectTechnologyOrderByWithRelationInput | Prisma.ProjectTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.ProjectTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectTechnologyScalarFieldEnum | Prisma.ProjectTechnologyScalarFieldEnum[];
};
export type Technology$recommendationsAsCurrentArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type Technology$recommendationsAsRecommendedArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type TechnologyDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.TechnologySelect<ExtArgs> | null;
    omit?: Prisma.TechnologyOmit<ExtArgs> | null;
    include?: Prisma.TechnologyInclude<ExtArgs> | null;
};
