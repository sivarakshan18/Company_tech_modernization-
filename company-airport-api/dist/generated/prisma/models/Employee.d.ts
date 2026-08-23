import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type EmployeeModel = runtime.Types.Result.DefaultSelection<Prisma.$EmployeePayload>;
export type AggregateEmployee = {
    _count: EmployeeCountAggregateOutputType | null;
    _avg: EmployeeAvgAggregateOutputType | null;
    _sum: EmployeeSumAggregateOutputType | null;
    _min: EmployeeMinAggregateOutputType | null;
    _max: EmployeeMaxAggregateOutputType | null;
};
export type EmployeeAvgAggregateOutputType = {
    experienceYears: number | null;
};
export type EmployeeSumAggregateOutputType = {
    experienceYears: number | null;
};
export type EmployeeMinAggregateOutputType = {
    id: string | null;
    name: string | null;
    email: string | null;
    avatarUrl: string | null;
    department: $Enums.Department | null;
    team: string | null;
    role: string | null;
    experienceYears: number | null;
    isAvailableForAssignment: boolean | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type EmployeeMaxAggregateOutputType = {
    id: string | null;
    name: string | null;
    email: string | null;
    avatarUrl: string | null;
    department: $Enums.Department | null;
    team: string | null;
    role: string | null;
    experienceYears: number | null;
    isAvailableForAssignment: boolean | null;
    deletedAt: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type EmployeeCountAggregateOutputType = {
    id: number;
    name: number;
    email: number;
    avatarUrl: number;
    department: number;
    team: number;
    role: number;
    experienceYears: number;
    isAvailableForAssignment: number;
    deletedAt: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type EmployeeAvgAggregateInputType = {
    experienceYears?: true;
};
export type EmployeeSumAggregateInputType = {
    experienceYears?: true;
};
export type EmployeeMinAggregateInputType = {
    id?: true;
    name?: true;
    email?: true;
    avatarUrl?: true;
    department?: true;
    team?: true;
    role?: true;
    experienceYears?: true;
    isAvailableForAssignment?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type EmployeeMaxAggregateInputType = {
    id?: true;
    name?: true;
    email?: true;
    avatarUrl?: true;
    department?: true;
    team?: true;
    role?: true;
    experienceYears?: true;
    isAvailableForAssignment?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type EmployeeCountAggregateInputType = {
    id?: true;
    name?: true;
    email?: true;
    avatarUrl?: true;
    department?: true;
    team?: true;
    role?: true;
    experienceYears?: true;
    isAvailableForAssignment?: true;
    deletedAt?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type EmployeeAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeWhereInput;
    orderBy?: Prisma.EmployeeOrderByWithRelationInput | Prisma.EmployeeOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | EmployeeCountAggregateInputType;
    _avg?: EmployeeAvgAggregateInputType;
    _sum?: EmployeeSumAggregateInputType;
    _min?: EmployeeMinAggregateInputType;
    _max?: EmployeeMaxAggregateInputType;
};
export type GetEmployeeAggregateType<T extends EmployeeAggregateArgs> = {
    [P in keyof T & keyof AggregateEmployee]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateEmployee[P]> : Prisma.GetScalarType<T[P], AggregateEmployee[P]>;
};
export type EmployeeGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeWhereInput;
    orderBy?: Prisma.EmployeeOrderByWithAggregationInput | Prisma.EmployeeOrderByWithAggregationInput[];
    by: Prisma.EmployeeScalarFieldEnum[] | Prisma.EmployeeScalarFieldEnum;
    having?: Prisma.EmployeeScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: EmployeeCountAggregateInputType | true;
    _avg?: EmployeeAvgAggregateInputType;
    _sum?: EmployeeSumAggregateInputType;
    _min?: EmployeeMinAggregateInputType;
    _max?: EmployeeMaxAggregateInputType;
};
export type EmployeeGroupByOutputType = {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment: boolean;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    _count: EmployeeCountAggregateOutputType | null;
    _avg: EmployeeAvgAggregateOutputType | null;
    _sum: EmployeeSumAggregateOutputType | null;
    _min: EmployeeMinAggregateOutputType | null;
    _max: EmployeeMaxAggregateOutputType | null;
};
export type GetEmployeeGroupByPayload<T extends EmployeeGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<EmployeeGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof EmployeeGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], EmployeeGroupByOutputType[P]> : Prisma.GetScalarType<T[P], EmployeeGroupByOutputType[P]>;
}>>;
export type EmployeeWhereInput = {
    AND?: Prisma.EmployeeWhereInput | Prisma.EmployeeWhereInput[];
    OR?: Prisma.EmployeeWhereInput[];
    NOT?: Prisma.EmployeeWhereInput | Prisma.EmployeeWhereInput[];
    id?: Prisma.StringFilter<"Employee"> | string;
    name?: Prisma.StringFilter<"Employee"> | string;
    email?: Prisma.StringFilter<"Employee"> | string;
    avatarUrl?: Prisma.StringNullableFilter<"Employee"> | string | null;
    department?: Prisma.EnumDepartmentFilter<"Employee"> | $Enums.Department;
    team?: Prisma.StringFilter<"Employee"> | string;
    role?: Prisma.StringFilter<"Employee"> | string;
    experienceYears?: Prisma.IntFilter<"Employee"> | number;
    isAvailableForAssignment?: Prisma.BoolFilter<"Employee"> | boolean;
    deletedAt?: Prisma.DateTimeNullableFilter<"Employee"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Employee"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Employee"> | Date | string;
    skills?: Prisma.EmployeeSkillListRelationFilter;
    projectAssignments?: Prisma.ProjectEmployeeListRelationFilter;
    managedProjects?: Prisma.ProjectListRelationFilter;
    statusChangesMade?: Prisma.ProjectStatusHistoryListRelationFilter;
    ownedFeatures?: Prisma.FeatureListRelationFilter;
};
export type EmployeeOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    avatarUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    department?: Prisma.SortOrder;
    team?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    experienceYears?: Prisma.SortOrder;
    isAvailableForAssignment?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    skills?: Prisma.EmployeeSkillOrderByRelationAggregateInput;
    projectAssignments?: Prisma.ProjectEmployeeOrderByRelationAggregateInput;
    managedProjects?: Prisma.ProjectOrderByRelationAggregateInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryOrderByRelationAggregateInput;
    ownedFeatures?: Prisma.FeatureOrderByRelationAggregateInput;
};
export type EmployeeWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    email?: string;
    AND?: Prisma.EmployeeWhereInput | Prisma.EmployeeWhereInput[];
    OR?: Prisma.EmployeeWhereInput[];
    NOT?: Prisma.EmployeeWhereInput | Prisma.EmployeeWhereInput[];
    name?: Prisma.StringFilter<"Employee"> | string;
    avatarUrl?: Prisma.StringNullableFilter<"Employee"> | string | null;
    department?: Prisma.EnumDepartmentFilter<"Employee"> | $Enums.Department;
    team?: Prisma.StringFilter<"Employee"> | string;
    role?: Prisma.StringFilter<"Employee"> | string;
    experienceYears?: Prisma.IntFilter<"Employee"> | number;
    isAvailableForAssignment?: Prisma.BoolFilter<"Employee"> | boolean;
    deletedAt?: Prisma.DateTimeNullableFilter<"Employee"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Employee"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Employee"> | Date | string;
    skills?: Prisma.EmployeeSkillListRelationFilter;
    projectAssignments?: Prisma.ProjectEmployeeListRelationFilter;
    managedProjects?: Prisma.ProjectListRelationFilter;
    statusChangesMade?: Prisma.ProjectStatusHistoryListRelationFilter;
    ownedFeatures?: Prisma.FeatureListRelationFilter;
}, "id" | "email">;
export type EmployeeOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    avatarUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    department?: Prisma.SortOrder;
    team?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    experienceYears?: Prisma.SortOrder;
    isAvailableForAssignment?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.EmployeeCountOrderByAggregateInput;
    _avg?: Prisma.EmployeeAvgOrderByAggregateInput;
    _max?: Prisma.EmployeeMaxOrderByAggregateInput;
    _min?: Prisma.EmployeeMinOrderByAggregateInput;
    _sum?: Prisma.EmployeeSumOrderByAggregateInput;
};
export type EmployeeScalarWhereWithAggregatesInput = {
    AND?: Prisma.EmployeeScalarWhereWithAggregatesInput | Prisma.EmployeeScalarWhereWithAggregatesInput[];
    OR?: Prisma.EmployeeScalarWhereWithAggregatesInput[];
    NOT?: Prisma.EmployeeScalarWhereWithAggregatesInput | Prisma.EmployeeScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Employee"> | string;
    name?: Prisma.StringWithAggregatesFilter<"Employee"> | string;
    email?: Prisma.StringWithAggregatesFilter<"Employee"> | string;
    avatarUrl?: Prisma.StringNullableWithAggregatesFilter<"Employee"> | string | null;
    department?: Prisma.EnumDepartmentWithAggregatesFilter<"Employee"> | $Enums.Department;
    team?: Prisma.StringWithAggregatesFilter<"Employee"> | string;
    role?: Prisma.StringWithAggregatesFilter<"Employee"> | string;
    experienceYears?: Prisma.IntWithAggregatesFilter<"Employee"> | number;
    isAvailableForAssignment?: Prisma.BoolWithAggregatesFilter<"Employee"> | boolean;
    deletedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"Employee"> | Date | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Employee"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Employee"> | Date | string;
};
export type EmployeeCreateInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUncheckedCreateInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeCreateManyInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    avatarUrl?: Prisma.SortOrder;
    department?: Prisma.SortOrder;
    team?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    experienceYears?: Prisma.SortOrder;
    isAvailableForAssignment?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeAvgOrderByAggregateInput = {
    experienceYears?: Prisma.SortOrder;
};
export type EmployeeMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    avatarUrl?: Prisma.SortOrder;
    department?: Prisma.SortOrder;
    team?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    experienceYears?: Prisma.SortOrder;
    isAvailableForAssignment?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    avatarUrl?: Prisma.SortOrder;
    department?: Prisma.SortOrder;
    team?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    experienceYears?: Prisma.SortOrder;
    isAvailableForAssignment?: Prisma.SortOrder;
    deletedAt?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeSumOrderByAggregateInput = {
    experienceYears?: Prisma.SortOrder;
};
export type EmployeeScalarRelationFilter = {
    is?: Prisma.EmployeeWhereInput;
    isNot?: Prisma.EmployeeWhereInput;
};
export type EmployeeNullableScalarRelationFilter = {
    is?: Prisma.EmployeeWhereInput | null;
    isNot?: Prisma.EmployeeWhereInput | null;
};
export type StringFieldUpdateOperationsInput = {
    set?: string;
};
export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null;
};
export type EnumDepartmentFieldUpdateOperationsInput = {
    set?: $Enums.Department;
};
export type IntFieldUpdateOperationsInput = {
    set?: number;
    increment?: number;
    decrement?: number;
    multiply?: number;
    divide?: number;
};
export type BoolFieldUpdateOperationsInput = {
    set?: boolean;
};
export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null;
};
export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string;
};
export type EmployeeCreateNestedOneWithoutSkillsInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutSkillsInput, Prisma.EmployeeUncheckedCreateWithoutSkillsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutSkillsInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateOneRequiredWithoutSkillsNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutSkillsInput, Prisma.EmployeeUncheckedCreateWithoutSkillsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutSkillsInput;
    upsert?: Prisma.EmployeeUpsertWithoutSkillsInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.EmployeeUpdateToOneWithWhereWithoutSkillsInput, Prisma.EmployeeUpdateWithoutSkillsInput>, Prisma.EmployeeUncheckedUpdateWithoutSkillsInput>;
};
export type EmployeeCreateNestedOneWithoutManagedProjectsInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedCreateWithoutManagedProjectsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutManagedProjectsInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateOneWithoutManagedProjectsNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedCreateWithoutManagedProjectsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutManagedProjectsInput;
    upsert?: Prisma.EmployeeUpsertWithoutManagedProjectsInput;
    disconnect?: Prisma.EmployeeWhereInput | boolean;
    delete?: Prisma.EmployeeWhereInput | boolean;
    connect?: Prisma.EmployeeWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.EmployeeUpdateToOneWithWhereWithoutManagedProjectsInput, Prisma.EmployeeUpdateWithoutManagedProjectsInput>, Prisma.EmployeeUncheckedUpdateWithoutManagedProjectsInput>;
};
export type EmployeeCreateNestedOneWithoutStatusChangesMadeInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedCreateWithoutStatusChangesMadeInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutStatusChangesMadeInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateOneWithoutStatusChangesMadeNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedCreateWithoutStatusChangesMadeInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutStatusChangesMadeInput;
    upsert?: Prisma.EmployeeUpsertWithoutStatusChangesMadeInput;
    disconnect?: Prisma.EmployeeWhereInput | boolean;
    delete?: Prisma.EmployeeWhereInput | boolean;
    connect?: Prisma.EmployeeWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.EmployeeUpdateToOneWithWhereWithoutStatusChangesMadeInput, Prisma.EmployeeUpdateWithoutStatusChangesMadeInput>, Prisma.EmployeeUncheckedUpdateWithoutStatusChangesMadeInput>;
};
export type EmployeeCreateNestedOneWithoutOwnedFeaturesInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedCreateWithoutOwnedFeaturesInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutOwnedFeaturesInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateOneWithoutOwnedFeaturesNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedCreateWithoutOwnedFeaturesInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutOwnedFeaturesInput;
    upsert?: Prisma.EmployeeUpsertWithoutOwnedFeaturesInput;
    disconnect?: Prisma.EmployeeWhereInput | boolean;
    delete?: Prisma.EmployeeWhereInput | boolean;
    connect?: Prisma.EmployeeWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.EmployeeUpdateToOneWithWhereWithoutOwnedFeaturesInput, Prisma.EmployeeUpdateWithoutOwnedFeaturesInput>, Prisma.EmployeeUncheckedUpdateWithoutOwnedFeaturesInput>;
};
export type EmployeeCreateNestedOneWithoutProjectAssignmentsInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedCreateWithoutProjectAssignmentsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutProjectAssignmentsInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateOneRequiredWithoutProjectAssignmentsNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeCreateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedCreateWithoutProjectAssignmentsInput>;
    connectOrCreate?: Prisma.EmployeeCreateOrConnectWithoutProjectAssignmentsInput;
    upsert?: Prisma.EmployeeUpsertWithoutProjectAssignmentsInput;
    connect?: Prisma.EmployeeWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.EmployeeUpdateToOneWithWhereWithoutProjectAssignmentsInput, Prisma.EmployeeUpdateWithoutProjectAssignmentsInput>, Prisma.EmployeeUncheckedUpdateWithoutProjectAssignmentsInput>;
};
export type EmployeeCreateWithoutSkillsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projectAssignments?: Prisma.ProjectEmployeeCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUncheckedCreateWithoutSkillsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeCreateOrConnectWithoutSkillsInput = {
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutSkillsInput, Prisma.EmployeeUncheckedCreateWithoutSkillsInput>;
};
export type EmployeeUpsertWithoutSkillsInput = {
    update: Prisma.XOR<Prisma.EmployeeUpdateWithoutSkillsInput, Prisma.EmployeeUncheckedUpdateWithoutSkillsInput>;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutSkillsInput, Prisma.EmployeeUncheckedCreateWithoutSkillsInput>;
    where?: Prisma.EmployeeWhereInput;
};
export type EmployeeUpdateToOneWithWhereWithoutSkillsInput = {
    where?: Prisma.EmployeeWhereInput;
    data: Prisma.XOR<Prisma.EmployeeUpdateWithoutSkillsInput, Prisma.EmployeeUncheckedUpdateWithoutSkillsInput>;
};
export type EmployeeUpdateWithoutSkillsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projectAssignments?: Prisma.ProjectEmployeeUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeUncheckedUpdateWithoutSkillsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeCreateWithoutManagedProjectsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeCreateNestedManyWithoutEmployeeInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUncheckedCreateWithoutManagedProjectsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeCreateOrConnectWithoutManagedProjectsInput = {
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedCreateWithoutManagedProjectsInput>;
};
export type EmployeeUpsertWithoutManagedProjectsInput = {
    update: Prisma.XOR<Prisma.EmployeeUpdateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedUpdateWithoutManagedProjectsInput>;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedCreateWithoutManagedProjectsInput>;
    where?: Prisma.EmployeeWhereInput;
};
export type EmployeeUpdateToOneWithWhereWithoutManagedProjectsInput = {
    where?: Prisma.EmployeeWhereInput;
    data: Prisma.XOR<Prisma.EmployeeUpdateWithoutManagedProjectsInput, Prisma.EmployeeUncheckedUpdateWithoutManagedProjectsInput>;
};
export type EmployeeUpdateWithoutManagedProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUpdateManyWithoutEmployeeNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeUncheckedUpdateWithoutManagedProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeCreateWithoutStatusChangesMadeInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectCreateNestedManyWithoutProjectManagerInput;
    ownedFeatures?: Prisma.FeatureCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUncheckedCreateWithoutStatusChangesMadeInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutProjectManagerInput;
    ownedFeatures?: Prisma.FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeCreateOrConnectWithoutStatusChangesMadeInput = {
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedCreateWithoutStatusChangesMadeInput>;
};
export type EmployeeUpsertWithoutStatusChangesMadeInput = {
    update: Prisma.XOR<Prisma.EmployeeUpdateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedUpdateWithoutStatusChangesMadeInput>;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedCreateWithoutStatusChangesMadeInput>;
    where?: Prisma.EmployeeWhereInput;
};
export type EmployeeUpdateToOneWithWhereWithoutStatusChangesMadeInput = {
    where?: Prisma.EmployeeWhereInput;
    data: Prisma.XOR<Prisma.EmployeeUpdateWithoutStatusChangesMadeInput, Prisma.EmployeeUncheckedUpdateWithoutStatusChangesMadeInput>;
};
export type EmployeeUpdateWithoutStatusChangesMadeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUpdateManyWithoutProjectManagerNestedInput;
    ownedFeatures?: Prisma.FeatureUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeUncheckedUpdateWithoutStatusChangesMadeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutProjectManagerNestedInput;
    ownedFeatures?: Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeCreateWithoutOwnedFeaturesInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryCreateNestedManyWithoutChangedByInput;
};
export type EmployeeUncheckedCreateWithoutOwnedFeaturesInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput;
};
export type EmployeeCreateOrConnectWithoutOwnedFeaturesInput = {
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedCreateWithoutOwnedFeaturesInput>;
};
export type EmployeeUpsertWithoutOwnedFeaturesInput = {
    update: Prisma.XOR<Prisma.EmployeeUpdateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedUpdateWithoutOwnedFeaturesInput>;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedCreateWithoutOwnedFeaturesInput>;
    where?: Prisma.EmployeeWhereInput;
};
export type EmployeeUpdateToOneWithWhereWithoutOwnedFeaturesInput = {
    where?: Prisma.EmployeeWhereInput;
    data: Prisma.XOR<Prisma.EmployeeUpdateWithoutOwnedFeaturesInput, Prisma.EmployeeUncheckedUpdateWithoutOwnedFeaturesInput>;
};
export type EmployeeUpdateWithoutOwnedFeaturesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput;
};
export type EmployeeUncheckedUpdateWithoutOwnedFeaturesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput;
    projectAssignments?: Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput;
};
export type EmployeeCreateWithoutProjectAssignmentsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeUncheckedCreateWithoutProjectAssignmentsInput = {
    id?: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    department: $Enums.Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    deletedAt?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    skills?: Prisma.EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput;
    managedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutProjectManagerInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput;
    ownedFeatures?: Prisma.FeatureUncheckedCreateNestedManyWithoutOwnerEmployeeInput;
};
export type EmployeeCreateOrConnectWithoutProjectAssignmentsInput = {
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedCreateWithoutProjectAssignmentsInput>;
};
export type EmployeeUpsertWithoutProjectAssignmentsInput = {
    update: Prisma.XOR<Prisma.EmployeeUpdateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedUpdateWithoutProjectAssignmentsInput>;
    create: Prisma.XOR<Prisma.EmployeeCreateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedCreateWithoutProjectAssignmentsInput>;
    where?: Prisma.EmployeeWhereInput;
};
export type EmployeeUpdateToOneWithWhereWithoutProjectAssignmentsInput = {
    where?: Prisma.EmployeeWhereInput;
    data: Prisma.XOR<Prisma.EmployeeUpdateWithoutProjectAssignmentsInput, Prisma.EmployeeUncheckedUpdateWithoutProjectAssignmentsInput>;
};
export type EmployeeUpdateWithoutProjectAssignmentsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeUncheckedUpdateWithoutProjectAssignmentsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    avatarUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    department?: Prisma.EnumDepartmentFieldUpdateOperationsInput | $Enums.Department;
    team?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.StringFieldUpdateOperationsInput | string;
    experienceYears?: Prisma.IntFieldUpdateOperationsInput | number;
    isAvailableForAssignment?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    deletedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    skills?: Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput;
    managedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutProjectManagerNestedInput;
    statusChangesMade?: Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput;
    ownedFeatures?: Prisma.FeatureUncheckedUpdateManyWithoutOwnerEmployeeNestedInput;
};
export type EmployeeCountOutputType = {
    skills: number;
    projectAssignments: number;
    managedProjects: number;
    statusChangesMade: number;
    ownedFeatures: number;
};
export type EmployeeCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    skills?: boolean | EmployeeCountOutputTypeCountSkillsArgs;
    projectAssignments?: boolean | EmployeeCountOutputTypeCountProjectAssignmentsArgs;
    managedProjects?: boolean | EmployeeCountOutputTypeCountManagedProjectsArgs;
    statusChangesMade?: boolean | EmployeeCountOutputTypeCountStatusChangesMadeArgs;
    ownedFeatures?: boolean | EmployeeCountOutputTypeCountOwnedFeaturesArgs;
};
export type EmployeeCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeCountOutputTypeSelect<ExtArgs> | null;
};
export type EmployeeCountOutputTypeCountSkillsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeSkillWhereInput;
};
export type EmployeeCountOutputTypeCountProjectAssignmentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectEmployeeWhereInput;
};
export type EmployeeCountOutputTypeCountManagedProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectWhereInput;
};
export type EmployeeCountOutputTypeCountStatusChangesMadeArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectStatusHistoryWhereInput;
};
export type EmployeeCountOutputTypeCountOwnedFeaturesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.FeatureWhereInput;
};
export type EmployeeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    email?: boolean;
    avatarUrl?: boolean;
    department?: boolean;
    team?: boolean;
    role?: boolean;
    experienceYears?: boolean;
    isAvailableForAssignment?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    skills?: boolean | Prisma.Employee$skillsArgs<ExtArgs>;
    projectAssignments?: boolean | Prisma.Employee$projectAssignmentsArgs<ExtArgs>;
    managedProjects?: boolean | Prisma.Employee$managedProjectsArgs<ExtArgs>;
    statusChangesMade?: boolean | Prisma.Employee$statusChangesMadeArgs<ExtArgs>;
    ownedFeatures?: boolean | Prisma.Employee$ownedFeaturesArgs<ExtArgs>;
    _count?: boolean | Prisma.EmployeeCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["employee"]>;
export type EmployeeSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    email?: boolean;
    avatarUrl?: boolean;
    department?: boolean;
    team?: boolean;
    role?: boolean;
    experienceYears?: boolean;
    isAvailableForAssignment?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["employee"]>;
export type EmployeeSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    email?: boolean;
    avatarUrl?: boolean;
    department?: boolean;
    team?: boolean;
    role?: boolean;
    experienceYears?: boolean;
    isAvailableForAssignment?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["employee"]>;
export type EmployeeSelectScalar = {
    id?: boolean;
    name?: boolean;
    email?: boolean;
    avatarUrl?: boolean;
    department?: boolean;
    team?: boolean;
    role?: boolean;
    experienceYears?: boolean;
    isAvailableForAssignment?: boolean;
    deletedAt?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type EmployeeOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "name" | "email" | "avatarUrl" | "department" | "team" | "role" | "experienceYears" | "isAvailableForAssignment" | "deletedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["employee"]>;
export type EmployeeInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    skills?: boolean | Prisma.Employee$skillsArgs<ExtArgs>;
    projectAssignments?: boolean | Prisma.Employee$projectAssignmentsArgs<ExtArgs>;
    managedProjects?: boolean | Prisma.Employee$managedProjectsArgs<ExtArgs>;
    statusChangesMade?: boolean | Prisma.Employee$statusChangesMadeArgs<ExtArgs>;
    ownedFeatures?: boolean | Prisma.Employee$ownedFeaturesArgs<ExtArgs>;
    _count?: boolean | Prisma.EmployeeCountOutputTypeDefaultArgs<ExtArgs>;
};
export type EmployeeIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type EmployeeIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $EmployeePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Employee";
    objects: {
        skills: Prisma.$EmployeeSkillPayload<ExtArgs>[];
        projectAssignments: Prisma.$ProjectEmployeePayload<ExtArgs>[];
        managedProjects: Prisma.$ProjectPayload<ExtArgs>[];
        statusChangesMade: Prisma.$ProjectStatusHistoryPayload<ExtArgs>[];
        ownedFeatures: Prisma.$FeaturePayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        name: string;
        email: string;
        avatarUrl: string | null;
        department: $Enums.Department;
        team: string;
        role: string;
        experienceYears: number;
        isAvailableForAssignment: boolean;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["employee"]>;
    composites: {};
};
export type EmployeeGetPayload<S extends boolean | null | undefined | EmployeeDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$EmployeePayload, S>;
export type EmployeeCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<EmployeeFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: EmployeeCountAggregateInputType | true;
};
export interface EmployeeDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Employee'];
        meta: {
            name: 'Employee';
        };
    };
    findUnique<T extends EmployeeFindUniqueArgs>(args: Prisma.SelectSubset<T, EmployeeFindUniqueArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends EmployeeFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, EmployeeFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends EmployeeFindFirstArgs>(args?: Prisma.SelectSubset<T, EmployeeFindFirstArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends EmployeeFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, EmployeeFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends EmployeeFindManyArgs>(args?: Prisma.SelectSubset<T, EmployeeFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends EmployeeCreateArgs>(args: Prisma.SelectSubset<T, EmployeeCreateArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends EmployeeCreateManyArgs>(args?: Prisma.SelectSubset<T, EmployeeCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends EmployeeCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, EmployeeCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends EmployeeDeleteArgs>(args: Prisma.SelectSubset<T, EmployeeDeleteArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends EmployeeUpdateArgs>(args: Prisma.SelectSubset<T, EmployeeUpdateArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends EmployeeDeleteManyArgs>(args?: Prisma.SelectSubset<T, EmployeeDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends EmployeeUpdateManyArgs>(args: Prisma.SelectSubset<T, EmployeeUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends EmployeeUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, EmployeeUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends EmployeeUpsertArgs>(args: Prisma.SelectSubset<T, EmployeeUpsertArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends EmployeeCountArgs>(args?: Prisma.Subset<T, EmployeeCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], EmployeeCountAggregateOutputType> : number>;
    aggregate<T extends EmployeeAggregateArgs>(args: Prisma.Subset<T, EmployeeAggregateArgs>): Prisma.PrismaPromise<GetEmployeeAggregateType<T>>;
    groupBy<T extends EmployeeGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: EmployeeGroupByArgs['orderBy'];
    } : {
        orderBy?: EmployeeGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, EmployeeGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmployeeGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: EmployeeFieldRefs;
}
export interface Prisma__EmployeeClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    skills<T extends Prisma.Employee$skillsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Employee$skillsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    projectAssignments<T extends Prisma.Employee$projectAssignmentsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Employee$projectAssignmentsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    managedProjects<T extends Prisma.Employee$managedProjectsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Employee$managedProjectsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    statusChangesMade<T extends Prisma.Employee$statusChangesMadeArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Employee$statusChangesMadeArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    ownedFeatures<T extends Prisma.Employee$ownedFeaturesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Employee$ownedFeaturesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$FeaturePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface EmployeeFieldRefs {
    readonly id: Prisma.FieldRef<"Employee", 'String'>;
    readonly name: Prisma.FieldRef<"Employee", 'String'>;
    readonly email: Prisma.FieldRef<"Employee", 'String'>;
    readonly avatarUrl: Prisma.FieldRef<"Employee", 'String'>;
    readonly department: Prisma.FieldRef<"Employee", 'Department'>;
    readonly team: Prisma.FieldRef<"Employee", 'String'>;
    readonly role: Prisma.FieldRef<"Employee", 'String'>;
    readonly experienceYears: Prisma.FieldRef<"Employee", 'Int'>;
    readonly isAvailableForAssignment: Prisma.FieldRef<"Employee", 'Boolean'>;
    readonly deletedAt: Prisma.FieldRef<"Employee", 'DateTime'>;
    readonly createdAt: Prisma.FieldRef<"Employee", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Employee", 'DateTime'>;
}
export type EmployeeFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where?: Prisma.EmployeeWhereInput;
    orderBy?: Prisma.EmployeeOrderByWithRelationInput | Prisma.EmployeeOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EmployeeScalarFieldEnum | Prisma.EmployeeScalarFieldEnum[];
};
export type EmployeeFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where?: Prisma.EmployeeWhereInput;
    orderBy?: Prisma.EmployeeOrderByWithRelationInput | Prisma.EmployeeOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EmployeeScalarFieldEnum | Prisma.EmployeeScalarFieldEnum[];
};
export type EmployeeFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where?: Prisma.EmployeeWhereInput;
    orderBy?: Prisma.EmployeeOrderByWithRelationInput | Prisma.EmployeeOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EmployeeScalarFieldEnum | Prisma.EmployeeScalarFieldEnum[];
};
export type EmployeeCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeCreateInput, Prisma.EmployeeUncheckedCreateInput>;
};
export type EmployeeCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.EmployeeCreateManyInput | Prisma.EmployeeCreateManyInput[];
    skipDuplicates?: boolean;
};
export type EmployeeCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    data: Prisma.EmployeeCreateManyInput | Prisma.EmployeeCreateManyInput[];
    skipDuplicates?: boolean;
};
export type EmployeeUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeUpdateInput, Prisma.EmployeeUncheckedUpdateInput>;
    where: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.EmployeeUpdateManyMutationInput, Prisma.EmployeeUncheckedUpdateManyInput>;
    where?: Prisma.EmployeeWhereInput;
    limit?: number;
};
export type EmployeeUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeUpdateManyMutationInput, Prisma.EmployeeUncheckedUpdateManyInput>;
    where?: Prisma.EmployeeWhereInput;
    limit?: number;
};
export type EmployeeUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where: Prisma.EmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeCreateInput, Prisma.EmployeeUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.EmployeeUpdateInput, Prisma.EmployeeUncheckedUpdateInput>;
};
export type EmployeeDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where: Prisma.EmployeeWhereUniqueInput;
};
export type EmployeeDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeWhereInput;
    limit?: number;
};
export type Employee$skillsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    where?: Prisma.EmployeeSkillWhereInput;
    orderBy?: Prisma.EmployeeSkillOrderByWithRelationInput | Prisma.EmployeeSkillOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeSkillWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EmployeeSkillScalarFieldEnum | Prisma.EmployeeSkillScalarFieldEnum[];
};
export type Employee$projectAssignmentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    where?: Prisma.ProjectEmployeeWhereInput;
    orderBy?: Prisma.ProjectEmployeeOrderByWithRelationInput | Prisma.ProjectEmployeeOrderByWithRelationInput[];
    cursor?: Prisma.ProjectEmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectEmployeeScalarFieldEnum | Prisma.ProjectEmployeeScalarFieldEnum[];
};
export type Employee$managedProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectSelect<ExtArgs> | null;
    omit?: Prisma.ProjectOmit<ExtArgs> | null;
    include?: Prisma.ProjectInclude<ExtArgs> | null;
    where?: Prisma.ProjectWhereInput;
    orderBy?: Prisma.ProjectOrderByWithRelationInput | Prisma.ProjectOrderByWithRelationInput[];
    cursor?: Prisma.ProjectWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectScalarFieldEnum | Prisma.ProjectScalarFieldEnum[];
};
export type Employee$statusChangesMadeArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    where?: Prisma.ProjectStatusHistoryWhereInput;
    orderBy?: Prisma.ProjectStatusHistoryOrderByWithRelationInput | Prisma.ProjectStatusHistoryOrderByWithRelationInput[];
    cursor?: Prisma.ProjectStatusHistoryWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectStatusHistoryScalarFieldEnum | Prisma.ProjectStatusHistoryScalarFieldEnum[];
};
export type Employee$ownedFeaturesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type EmployeeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
};
