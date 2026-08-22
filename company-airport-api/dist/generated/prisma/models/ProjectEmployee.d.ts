import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProjectEmployeeModel = runtime.Types.Result.DefaultSelection<Prisma.$ProjectEmployeePayload>;
export type AggregateProjectEmployee = {
    _count: ProjectEmployeeCountAggregateOutputType | null;
    _min: ProjectEmployeeMinAggregateOutputType | null;
    _max: ProjectEmployeeMaxAggregateOutputType | null;
};
export type ProjectEmployeeMinAggregateOutputType = {
    projectId: string | null;
    employeeId: string | null;
    assignedAt: Date | null;
    unassignedAt: Date | null;
    roleOnProject: string | null;
};
export type ProjectEmployeeMaxAggregateOutputType = {
    projectId: string | null;
    employeeId: string | null;
    assignedAt: Date | null;
    unassignedAt: Date | null;
    roleOnProject: string | null;
};
export type ProjectEmployeeCountAggregateOutputType = {
    projectId: number;
    employeeId: number;
    assignedAt: number;
    unassignedAt: number;
    roleOnProject: number;
    _all: number;
};
export type ProjectEmployeeMinAggregateInputType = {
    projectId?: true;
    employeeId?: true;
    assignedAt?: true;
    unassignedAt?: true;
    roleOnProject?: true;
};
export type ProjectEmployeeMaxAggregateInputType = {
    projectId?: true;
    employeeId?: true;
    assignedAt?: true;
    unassignedAt?: true;
    roleOnProject?: true;
};
export type ProjectEmployeeCountAggregateInputType = {
    projectId?: true;
    employeeId?: true;
    assignedAt?: true;
    unassignedAt?: true;
    roleOnProject?: true;
    _all?: true;
};
export type ProjectEmployeeAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectEmployeeWhereInput;
    orderBy?: Prisma.ProjectEmployeeOrderByWithRelationInput | Prisma.ProjectEmployeeOrderByWithRelationInput[];
    cursor?: Prisma.ProjectEmployeeWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProjectEmployeeCountAggregateInputType;
    _min?: ProjectEmployeeMinAggregateInputType;
    _max?: ProjectEmployeeMaxAggregateInputType;
};
export type GetProjectEmployeeAggregateType<T extends ProjectEmployeeAggregateArgs> = {
    [P in keyof T & keyof AggregateProjectEmployee]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProjectEmployee[P]> : Prisma.GetScalarType<T[P], AggregateProjectEmployee[P]>;
};
export type ProjectEmployeeGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectEmployeeWhereInput;
    orderBy?: Prisma.ProjectEmployeeOrderByWithAggregationInput | Prisma.ProjectEmployeeOrderByWithAggregationInput[];
    by: Prisma.ProjectEmployeeScalarFieldEnum[] | Prisma.ProjectEmployeeScalarFieldEnum;
    having?: Prisma.ProjectEmployeeScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProjectEmployeeCountAggregateInputType | true;
    _min?: ProjectEmployeeMinAggregateInputType;
    _max?: ProjectEmployeeMaxAggregateInputType;
};
export type ProjectEmployeeGroupByOutputType = {
    projectId: string;
    employeeId: string;
    assignedAt: Date;
    unassignedAt: Date | null;
    roleOnProject: string | null;
    _count: ProjectEmployeeCountAggregateOutputType | null;
    _min: ProjectEmployeeMinAggregateOutputType | null;
    _max: ProjectEmployeeMaxAggregateOutputType | null;
};
export type GetProjectEmployeeGroupByPayload<T extends ProjectEmployeeGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProjectEmployeeGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProjectEmployeeGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProjectEmployeeGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProjectEmployeeGroupByOutputType[P]>;
}>>;
export type ProjectEmployeeWhereInput = {
    AND?: Prisma.ProjectEmployeeWhereInput | Prisma.ProjectEmployeeWhereInput[];
    OR?: Prisma.ProjectEmployeeWhereInput[];
    NOT?: Prisma.ProjectEmployeeWhereInput | Prisma.ProjectEmployeeWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    employeeId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    assignedAt?: Prisma.DateTimeFilter<"ProjectEmployee"> | Date | string;
    unassignedAt?: Prisma.DateTimeNullableFilter<"ProjectEmployee"> | Date | string | null;
    roleOnProject?: Prisma.StringNullableFilter<"ProjectEmployee"> | string | null;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
};
export type ProjectEmployeeOrderByWithRelationInput = {
    projectId?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    assignedAt?: Prisma.SortOrder;
    unassignedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    roleOnProject?: Prisma.SortOrderInput | Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    employee?: Prisma.EmployeeOrderByWithRelationInput;
};
export type ProjectEmployeeWhereUniqueInput = Prisma.AtLeast<{
    projectId_employeeId?: Prisma.ProjectEmployeeProjectIdEmployeeIdCompoundUniqueInput;
    AND?: Prisma.ProjectEmployeeWhereInput | Prisma.ProjectEmployeeWhereInput[];
    OR?: Prisma.ProjectEmployeeWhereInput[];
    NOT?: Prisma.ProjectEmployeeWhereInput | Prisma.ProjectEmployeeWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    employeeId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    assignedAt?: Prisma.DateTimeFilter<"ProjectEmployee"> | Date | string;
    unassignedAt?: Prisma.DateTimeNullableFilter<"ProjectEmployee"> | Date | string | null;
    roleOnProject?: Prisma.StringNullableFilter<"ProjectEmployee"> | string | null;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
}, "projectId_employeeId">;
export type ProjectEmployeeOrderByWithAggregationInput = {
    projectId?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    assignedAt?: Prisma.SortOrder;
    unassignedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    roleOnProject?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.ProjectEmployeeCountOrderByAggregateInput;
    _max?: Prisma.ProjectEmployeeMaxOrderByAggregateInput;
    _min?: Prisma.ProjectEmployeeMinOrderByAggregateInput;
};
export type ProjectEmployeeScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProjectEmployeeScalarWhereWithAggregatesInput | Prisma.ProjectEmployeeScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProjectEmployeeScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProjectEmployeeScalarWhereWithAggregatesInput | Prisma.ProjectEmployeeScalarWhereWithAggregatesInput[];
    projectId?: Prisma.StringWithAggregatesFilter<"ProjectEmployee"> | string;
    employeeId?: Prisma.StringWithAggregatesFilter<"ProjectEmployee"> | string;
    assignedAt?: Prisma.DateTimeWithAggregatesFilter<"ProjectEmployee"> | Date | string;
    unassignedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"ProjectEmployee"> | Date | string | null;
    roleOnProject?: Prisma.StringNullableWithAggregatesFilter<"ProjectEmployee"> | string | null;
};
export type ProjectEmployeeCreateInput = {
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
    project: Prisma.ProjectCreateNestedOneWithoutTeamEmployeesInput;
    employee: Prisma.EmployeeCreateNestedOneWithoutProjectAssignmentsInput;
};
export type ProjectEmployeeUncheckedCreateInput = {
    projectId: string;
    employeeId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeUpdateInput = {
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    project?: Prisma.ProjectUpdateOneRequiredWithoutTeamEmployeesNestedInput;
    employee?: Prisma.EmployeeUpdateOneRequiredWithoutProjectAssignmentsNestedInput;
};
export type ProjectEmployeeUncheckedUpdateInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeCreateManyInput = {
    projectId: string;
    employeeId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeUpdateManyMutationInput = {
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeUncheckedUpdateManyInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeListRelationFilter = {
    every?: Prisma.ProjectEmployeeWhereInput;
    some?: Prisma.ProjectEmployeeWhereInput;
    none?: Prisma.ProjectEmployeeWhereInput;
};
export type ProjectEmployeeOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProjectEmployeeProjectIdEmployeeIdCompoundUniqueInput = {
    projectId: string;
    employeeId: string;
};
export type ProjectEmployeeCountOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    assignedAt?: Prisma.SortOrder;
    unassignedAt?: Prisma.SortOrder;
    roleOnProject?: Prisma.SortOrder;
};
export type ProjectEmployeeMaxOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    assignedAt?: Prisma.SortOrder;
    unassignedAt?: Prisma.SortOrder;
    roleOnProject?: Prisma.SortOrder;
};
export type ProjectEmployeeMinOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    assignedAt?: Prisma.SortOrder;
    unassignedAt?: Prisma.SortOrder;
    roleOnProject?: Prisma.SortOrder;
};
export type ProjectEmployeeCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput> | Prisma.ProjectEmployeeCreateWithoutEmployeeInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput | Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyEmployeeInputEnvelope;
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
};
export type ProjectEmployeeUncheckedCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput> | Prisma.ProjectEmployeeCreateWithoutEmployeeInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput | Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyEmployeeInputEnvelope;
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
};
export type ProjectEmployeeUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput> | Prisma.ProjectEmployeeCreateWithoutEmployeeInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput | Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyEmployeeInputEnvelope;
    set?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    disconnect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    delete?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    update?: Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.ProjectEmployeeUpdateManyWithWhereWithoutEmployeeInput | Prisma.ProjectEmployeeUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
};
export type ProjectEmployeeUncheckedUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput> | Prisma.ProjectEmployeeCreateWithoutEmployeeInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput | Prisma.ProjectEmployeeCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyEmployeeInputEnvelope;
    set?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    disconnect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    delete?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    update?: Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.ProjectEmployeeUpdateManyWithWhereWithoutEmployeeInput | Prisma.ProjectEmployeeUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
};
export type ProjectEmployeeCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput> | Prisma.ProjectEmployeeCreateWithoutProjectInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput | Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
};
export type ProjectEmployeeUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput> | Prisma.ProjectEmployeeCreateWithoutProjectInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput | Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
};
export type ProjectEmployeeUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput> | Prisma.ProjectEmployeeCreateWithoutProjectInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput | Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    disconnect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    delete?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    update?: Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectEmployeeUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectEmployeeUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
};
export type ProjectEmployeeUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput> | Prisma.ProjectEmployeeCreateWithoutProjectInput[] | Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput | Prisma.ProjectEmployeeCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectEmployeeUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectEmployeeCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    disconnect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    delete?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    connect?: Prisma.ProjectEmployeeWhereUniqueInput | Prisma.ProjectEmployeeWhereUniqueInput[];
    update?: Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectEmployeeUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectEmployeeUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectEmployeeUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
};
export type ProjectEmployeeCreateWithoutEmployeeInput = {
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
    project: Prisma.ProjectCreateNestedOneWithoutTeamEmployeesInput;
};
export type ProjectEmployeeUncheckedCreateWithoutEmployeeInput = {
    projectId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeCreateOrConnectWithoutEmployeeInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput>;
};
export type ProjectEmployeeCreateManyEmployeeInputEnvelope = {
    data: Prisma.ProjectEmployeeCreateManyEmployeeInput | Prisma.ProjectEmployeeCreateManyEmployeeInput[];
    skipDuplicates?: boolean;
};
export type ProjectEmployeeUpsertWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectEmployeeUpdateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedUpdateWithoutEmployeeInput>;
    create: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedCreateWithoutEmployeeInput>;
};
export type ProjectEmployeeUpdateWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateWithoutEmployeeInput, Prisma.ProjectEmployeeUncheckedUpdateWithoutEmployeeInput>;
};
export type ProjectEmployeeUpdateManyWithWhereWithoutEmployeeInput = {
    where: Prisma.ProjectEmployeeScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateManyMutationInput, Prisma.ProjectEmployeeUncheckedUpdateManyWithoutEmployeeInput>;
};
export type ProjectEmployeeScalarWhereInput = {
    AND?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
    OR?: Prisma.ProjectEmployeeScalarWhereInput[];
    NOT?: Prisma.ProjectEmployeeScalarWhereInput | Prisma.ProjectEmployeeScalarWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    employeeId?: Prisma.StringFilter<"ProjectEmployee"> | string;
    assignedAt?: Prisma.DateTimeFilter<"ProjectEmployee"> | Date | string;
    unassignedAt?: Prisma.DateTimeNullableFilter<"ProjectEmployee"> | Date | string | null;
    roleOnProject?: Prisma.StringNullableFilter<"ProjectEmployee"> | string | null;
};
export type ProjectEmployeeCreateWithoutProjectInput = {
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
    employee: Prisma.EmployeeCreateNestedOneWithoutProjectAssignmentsInput;
};
export type ProjectEmployeeUncheckedCreateWithoutProjectInput = {
    employeeId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeCreateOrConnectWithoutProjectInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput>;
};
export type ProjectEmployeeCreateManyProjectInputEnvelope = {
    data: Prisma.ProjectEmployeeCreateManyProjectInput | Prisma.ProjectEmployeeCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ProjectEmployeeUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectEmployeeUpdateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ProjectEmployeeCreateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedCreateWithoutProjectInput>;
};
export type ProjectEmployeeUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateWithoutProjectInput, Prisma.ProjectEmployeeUncheckedUpdateWithoutProjectInput>;
};
export type ProjectEmployeeUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ProjectEmployeeScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateManyMutationInput, Prisma.ProjectEmployeeUncheckedUpdateManyWithoutProjectInput>;
};
export type ProjectEmployeeCreateManyEmployeeInput = {
    projectId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeUpdateWithoutEmployeeInput = {
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    project?: Prisma.ProjectUpdateOneRequiredWithoutTeamEmployeesNestedInput;
};
export type ProjectEmployeeUncheckedUpdateWithoutEmployeeInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeUncheckedUpdateManyWithoutEmployeeInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeCreateManyProjectInput = {
    employeeId: string;
    assignedAt?: Date | string;
    unassignedAt?: Date | string | null;
    roleOnProject?: string | null;
};
export type ProjectEmployeeUpdateWithoutProjectInput = {
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    employee?: Prisma.EmployeeUpdateOneRequiredWithoutProjectAssignmentsNestedInput;
};
export type ProjectEmployeeUncheckedUpdateWithoutProjectInput = {
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeUncheckedUpdateManyWithoutProjectInput = {
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    assignedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    unassignedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    roleOnProject?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectEmployeeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    employeeId?: boolean;
    assignedAt?: boolean;
    unassignedAt?: boolean;
    roleOnProject?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectEmployee"]>;
export type ProjectEmployeeSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    employeeId?: boolean;
    assignedAt?: boolean;
    unassignedAt?: boolean;
    roleOnProject?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectEmployee"]>;
export type ProjectEmployeeSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    employeeId?: boolean;
    assignedAt?: boolean;
    unassignedAt?: boolean;
    roleOnProject?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectEmployee"]>;
export type ProjectEmployeeSelectScalar = {
    projectId?: boolean;
    employeeId?: boolean;
    assignedAt?: boolean;
    unassignedAt?: boolean;
    roleOnProject?: boolean;
};
export type ProjectEmployeeOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"projectId" | "employeeId" | "assignedAt" | "unassignedAt" | "roleOnProject", ExtArgs["result"]["projectEmployee"]>;
export type ProjectEmployeeInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type ProjectEmployeeIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type ProjectEmployeeIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type $ProjectEmployeePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ProjectEmployee";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        employee: Prisma.$EmployeePayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        projectId: string;
        employeeId: string;
        assignedAt: Date;
        unassignedAt: Date | null;
        roleOnProject: string | null;
    }, ExtArgs["result"]["projectEmployee"]>;
    composites: {};
};
export type ProjectEmployeeGetPayload<S extends boolean | null | undefined | ProjectEmployeeDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload, S>;
export type ProjectEmployeeCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProjectEmployeeFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProjectEmployeeCountAggregateInputType | true;
};
export interface ProjectEmployeeDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProjectEmployee'];
        meta: {
            name: 'ProjectEmployee';
        };
    };
    findUnique<T extends ProjectEmployeeFindUniqueArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProjectEmployeeFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProjectEmployeeFindFirstArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProjectEmployeeFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProjectEmployeeFindManyArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProjectEmployeeCreateArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeCreateArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProjectEmployeeCreateManyArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProjectEmployeeCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProjectEmployeeDeleteArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeDeleteArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProjectEmployeeUpdateArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeUpdateArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProjectEmployeeDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProjectEmployeeDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProjectEmployeeUpdateManyArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProjectEmployeeUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProjectEmployeeUpsertArgs>(args: Prisma.SelectSubset<T, ProjectEmployeeUpsertArgs<ExtArgs>>): Prisma.Prisma__ProjectEmployeeClient<runtime.Types.Result.GetResult<Prisma.$ProjectEmployeePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProjectEmployeeCountArgs>(args?: Prisma.Subset<T, ProjectEmployeeCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProjectEmployeeCountAggregateOutputType> : number>;
    aggregate<T extends ProjectEmployeeAggregateArgs>(args: Prisma.Subset<T, ProjectEmployeeAggregateArgs>): Prisma.PrismaPromise<GetProjectEmployeeAggregateType<T>>;
    groupBy<T extends ProjectEmployeeGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProjectEmployeeGroupByArgs['orderBy'];
    } : {
        orderBy?: ProjectEmployeeGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProjectEmployeeGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProjectEmployeeGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProjectEmployeeFieldRefs;
}
export interface Prisma__ProjectEmployeeClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    employee<T extends Prisma.EmployeeDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.EmployeeDefaultArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProjectEmployeeFieldRefs {
    readonly projectId: Prisma.FieldRef<"ProjectEmployee", 'String'>;
    readonly employeeId: Prisma.FieldRef<"ProjectEmployee", 'String'>;
    readonly assignedAt: Prisma.FieldRef<"ProjectEmployee", 'DateTime'>;
    readonly unassignedAt: Prisma.FieldRef<"ProjectEmployee", 'DateTime'>;
    readonly roleOnProject: Prisma.FieldRef<"ProjectEmployee", 'String'>;
}
export type ProjectEmployeeFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    where: Prisma.ProjectEmployeeWhereUniqueInput;
};
export type ProjectEmployeeFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    where: Prisma.ProjectEmployeeWhereUniqueInput;
};
export type ProjectEmployeeFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectEmployeeFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectEmployeeFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectEmployeeCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectEmployeeCreateInput, Prisma.ProjectEmployeeUncheckedCreateInput>;
};
export type ProjectEmployeeCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProjectEmployeeCreateManyInput | Prisma.ProjectEmployeeCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProjectEmployeeCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    data: Prisma.ProjectEmployeeCreateManyInput | Prisma.ProjectEmployeeCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ProjectEmployeeIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ProjectEmployeeUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateInput, Prisma.ProjectEmployeeUncheckedUpdateInput>;
    where: Prisma.ProjectEmployeeWhereUniqueInput;
};
export type ProjectEmployeeUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateManyMutationInput, Prisma.ProjectEmployeeUncheckedUpdateManyInput>;
    where?: Prisma.ProjectEmployeeWhereInput;
    limit?: number;
};
export type ProjectEmployeeUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectEmployeeUpdateManyMutationInput, Prisma.ProjectEmployeeUncheckedUpdateManyInput>;
    where?: Prisma.ProjectEmployeeWhereInput;
    limit?: number;
    include?: Prisma.ProjectEmployeeIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ProjectEmployeeUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    where: Prisma.ProjectEmployeeWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectEmployeeCreateInput, Prisma.ProjectEmployeeUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProjectEmployeeUpdateInput, Prisma.ProjectEmployeeUncheckedUpdateInput>;
};
export type ProjectEmployeeDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
    where: Prisma.ProjectEmployeeWhereUniqueInput;
};
export type ProjectEmployeeDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectEmployeeWhereInput;
    limit?: number;
};
export type ProjectEmployeeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectEmployeeSelect<ExtArgs> | null;
    omit?: Prisma.ProjectEmployeeOmit<ExtArgs> | null;
    include?: Prisma.ProjectEmployeeInclude<ExtArgs> | null;
};
