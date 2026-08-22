import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProjectStatusHistoryModel = runtime.Types.Result.DefaultSelection<Prisma.$ProjectStatusHistoryPayload>;
export type AggregateProjectStatusHistory = {
    _count: ProjectStatusHistoryCountAggregateOutputType | null;
    _min: ProjectStatusHistoryMinAggregateOutputType | null;
    _max: ProjectStatusHistoryMaxAggregateOutputType | null;
};
export type ProjectStatusHistoryMinAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    status: $Enums.ProjectStatus | null;
    note: string | null;
    changedAt: Date | null;
    changedById: string | null;
};
export type ProjectStatusHistoryMaxAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    status: $Enums.ProjectStatus | null;
    note: string | null;
    changedAt: Date | null;
    changedById: string | null;
};
export type ProjectStatusHistoryCountAggregateOutputType = {
    id: number;
    projectId: number;
    status: number;
    note: number;
    changedAt: number;
    changedById: number;
    _all: number;
};
export type ProjectStatusHistoryMinAggregateInputType = {
    id?: true;
    projectId?: true;
    status?: true;
    note?: true;
    changedAt?: true;
    changedById?: true;
};
export type ProjectStatusHistoryMaxAggregateInputType = {
    id?: true;
    projectId?: true;
    status?: true;
    note?: true;
    changedAt?: true;
    changedById?: true;
};
export type ProjectStatusHistoryCountAggregateInputType = {
    id?: true;
    projectId?: true;
    status?: true;
    note?: true;
    changedAt?: true;
    changedById?: true;
    _all?: true;
};
export type ProjectStatusHistoryAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectStatusHistoryWhereInput;
    orderBy?: Prisma.ProjectStatusHistoryOrderByWithRelationInput | Prisma.ProjectStatusHistoryOrderByWithRelationInput[];
    cursor?: Prisma.ProjectStatusHistoryWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProjectStatusHistoryCountAggregateInputType;
    _min?: ProjectStatusHistoryMinAggregateInputType;
    _max?: ProjectStatusHistoryMaxAggregateInputType;
};
export type GetProjectStatusHistoryAggregateType<T extends ProjectStatusHistoryAggregateArgs> = {
    [P in keyof T & keyof AggregateProjectStatusHistory]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProjectStatusHistory[P]> : Prisma.GetScalarType<T[P], AggregateProjectStatusHistory[P]>;
};
export type ProjectStatusHistoryGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectStatusHistoryWhereInput;
    orderBy?: Prisma.ProjectStatusHistoryOrderByWithAggregationInput | Prisma.ProjectStatusHistoryOrderByWithAggregationInput[];
    by: Prisma.ProjectStatusHistoryScalarFieldEnum[] | Prisma.ProjectStatusHistoryScalarFieldEnum;
    having?: Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProjectStatusHistoryCountAggregateInputType | true;
    _min?: ProjectStatusHistoryMinAggregateInputType;
    _max?: ProjectStatusHistoryMaxAggregateInputType;
};
export type ProjectStatusHistoryGroupByOutputType = {
    id: string;
    projectId: string;
    status: $Enums.ProjectStatus;
    note: string | null;
    changedAt: Date;
    changedById: string | null;
    _count: ProjectStatusHistoryCountAggregateOutputType | null;
    _min: ProjectStatusHistoryMinAggregateOutputType | null;
    _max: ProjectStatusHistoryMaxAggregateOutputType | null;
};
export type GetProjectStatusHistoryGroupByPayload<T extends ProjectStatusHistoryGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProjectStatusHistoryGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProjectStatusHistoryGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProjectStatusHistoryGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProjectStatusHistoryGroupByOutputType[P]>;
}>>;
export type ProjectStatusHistoryWhereInput = {
    AND?: Prisma.ProjectStatusHistoryWhereInput | Prisma.ProjectStatusHistoryWhereInput[];
    OR?: Prisma.ProjectStatusHistoryWhereInput[];
    NOT?: Prisma.ProjectStatusHistoryWhereInput | Prisma.ProjectStatusHistoryWhereInput[];
    id?: Prisma.StringFilter<"ProjectStatusHistory"> | string;
    projectId?: Prisma.StringFilter<"ProjectStatusHistory"> | string;
    status?: Prisma.EnumProjectStatusFilter<"ProjectStatusHistory"> | $Enums.ProjectStatus;
    note?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
    changedAt?: Prisma.DateTimeFilter<"ProjectStatusHistory"> | Date | string;
    changedById?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
    changedBy?: Prisma.XOR<Prisma.EmployeeNullableScalarRelationFilter, Prisma.EmployeeWhereInput> | null;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
};
export type ProjectStatusHistoryOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    note?: Prisma.SortOrderInput | Prisma.SortOrder;
    changedAt?: Prisma.SortOrder;
    changedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    changedBy?: Prisma.EmployeeOrderByWithRelationInput;
    project?: Prisma.ProjectOrderByWithRelationInput;
};
export type ProjectStatusHistoryWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ProjectStatusHistoryWhereInput | Prisma.ProjectStatusHistoryWhereInput[];
    OR?: Prisma.ProjectStatusHistoryWhereInput[];
    NOT?: Prisma.ProjectStatusHistoryWhereInput | Prisma.ProjectStatusHistoryWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectStatusHistory"> | string;
    status?: Prisma.EnumProjectStatusFilter<"ProjectStatusHistory"> | $Enums.ProjectStatus;
    note?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
    changedAt?: Prisma.DateTimeFilter<"ProjectStatusHistory"> | Date | string;
    changedById?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
    changedBy?: Prisma.XOR<Prisma.EmployeeNullableScalarRelationFilter, Prisma.EmployeeWhereInput> | null;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
}, "id">;
export type ProjectStatusHistoryOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    note?: Prisma.SortOrderInput | Prisma.SortOrder;
    changedAt?: Prisma.SortOrder;
    changedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.ProjectStatusHistoryCountOrderByAggregateInput;
    _max?: Prisma.ProjectStatusHistoryMaxOrderByAggregateInput;
    _min?: Prisma.ProjectStatusHistoryMinOrderByAggregateInput;
};
export type ProjectStatusHistoryScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput | Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput | Prisma.ProjectStatusHistoryScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"ProjectStatusHistory"> | string;
    projectId?: Prisma.StringWithAggregatesFilter<"ProjectStatusHistory"> | string;
    status?: Prisma.EnumProjectStatusWithAggregatesFilter<"ProjectStatusHistory"> | $Enums.ProjectStatus;
    note?: Prisma.StringNullableWithAggregatesFilter<"ProjectStatusHistory"> | string | null;
    changedAt?: Prisma.DateTimeWithAggregatesFilter<"ProjectStatusHistory"> | Date | string;
    changedById?: Prisma.StringNullableWithAggregatesFilter<"ProjectStatusHistory"> | string | null;
};
export type ProjectStatusHistoryCreateInput = {
    id?: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedBy?: Prisma.EmployeeCreateNestedOneWithoutStatusChangesMadeInput;
    project: Prisma.ProjectCreateNestedOneWithoutStatusHistoryInput;
};
export type ProjectStatusHistoryUncheckedCreateInput = {
    id?: string;
    projectId: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedById?: string | null;
};
export type ProjectStatusHistoryUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedBy?: Prisma.EmployeeUpdateOneWithoutStatusChangesMadeNestedInput;
    project?: Prisma.ProjectUpdateOneRequiredWithoutStatusHistoryNestedInput;
};
export type ProjectStatusHistoryUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectStatusHistoryCreateManyInput = {
    id?: string;
    projectId: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedById?: string | null;
};
export type ProjectStatusHistoryUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectStatusHistoryUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectStatusHistoryListRelationFilter = {
    every?: Prisma.ProjectStatusHistoryWhereInput;
    some?: Prisma.ProjectStatusHistoryWhereInput;
    none?: Prisma.ProjectStatusHistoryWhereInput;
};
export type ProjectStatusHistoryOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProjectStatusHistoryCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    note?: Prisma.SortOrder;
    changedAt?: Prisma.SortOrder;
    changedById?: Prisma.SortOrder;
};
export type ProjectStatusHistoryMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    note?: Prisma.SortOrder;
    changedAt?: Prisma.SortOrder;
    changedById?: Prisma.SortOrder;
};
export type ProjectStatusHistoryMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    note?: Prisma.SortOrder;
    changedAt?: Prisma.SortOrder;
    changedById?: Prisma.SortOrder;
};
export type ProjectStatusHistoryCreateNestedManyWithoutChangedByInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput> | Prisma.ProjectStatusHistoryCreateWithoutChangedByInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyChangedByInputEnvelope;
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
};
export type ProjectStatusHistoryUncheckedCreateNestedManyWithoutChangedByInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput> | Prisma.ProjectStatusHistoryCreateWithoutChangedByInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyChangedByInputEnvelope;
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
};
export type ProjectStatusHistoryUpdateManyWithoutChangedByNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput> | Prisma.ProjectStatusHistoryCreateWithoutChangedByInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput[];
    upsert?: Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutChangedByInput | Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutChangedByInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyChangedByInputEnvelope;
    set?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    update?: Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutChangedByInput | Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutChangedByInput[];
    updateMany?: Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutChangedByInput | Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutChangedByInput[];
    deleteMany?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
};
export type ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput> | Prisma.ProjectStatusHistoryCreateWithoutChangedByInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutChangedByInput[];
    upsert?: Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutChangedByInput | Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutChangedByInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyChangedByInputEnvelope;
    set?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    update?: Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutChangedByInput | Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutChangedByInput[];
    updateMany?: Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutChangedByInput | Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutChangedByInput[];
    deleteMany?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
};
export type ProjectStatusHistoryCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput> | Prisma.ProjectStatusHistoryCreateWithoutProjectInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
};
export type ProjectStatusHistoryUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput> | Prisma.ProjectStatusHistoryCreateWithoutProjectInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
};
export type ProjectStatusHistoryUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput> | Prisma.ProjectStatusHistoryCreateWithoutProjectInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    update?: Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
};
export type ProjectStatusHistoryUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput> | Prisma.ProjectStatusHistoryCreateWithoutProjectInput[] | Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput | Prisma.ProjectStatusHistoryCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectStatusHistoryUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectStatusHistoryCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ProjectStatusHistoryWhereUniqueInput | Prisma.ProjectStatusHistoryWhereUniqueInput[];
    update?: Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectStatusHistoryUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectStatusHistoryUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
};
export type ProjectStatusHistoryCreateWithoutChangedByInput = {
    id?: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutStatusHistoryInput;
};
export type ProjectStatusHistoryUncheckedCreateWithoutChangedByInput = {
    id?: string;
    projectId: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
};
export type ProjectStatusHistoryCreateOrConnectWithoutChangedByInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput>;
};
export type ProjectStatusHistoryCreateManyChangedByInputEnvelope = {
    data: Prisma.ProjectStatusHistoryCreateManyChangedByInput | Prisma.ProjectStatusHistoryCreateManyChangedByInput[];
    skipDuplicates?: boolean;
};
export type ProjectStatusHistoryUpsertWithWhereUniqueWithoutChangedByInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedUpdateWithoutChangedByInput>;
    create: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutChangedByInput>;
};
export type ProjectStatusHistoryUpdateWithWhereUniqueWithoutChangedByInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateWithoutChangedByInput, Prisma.ProjectStatusHistoryUncheckedUpdateWithoutChangedByInput>;
};
export type ProjectStatusHistoryUpdateManyWithWhereWithoutChangedByInput = {
    where: Prisma.ProjectStatusHistoryScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateManyMutationInput, Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByInput>;
};
export type ProjectStatusHistoryScalarWhereInput = {
    AND?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
    OR?: Prisma.ProjectStatusHistoryScalarWhereInput[];
    NOT?: Prisma.ProjectStatusHistoryScalarWhereInput | Prisma.ProjectStatusHistoryScalarWhereInput[];
    id?: Prisma.StringFilter<"ProjectStatusHistory"> | string;
    projectId?: Prisma.StringFilter<"ProjectStatusHistory"> | string;
    status?: Prisma.EnumProjectStatusFilter<"ProjectStatusHistory"> | $Enums.ProjectStatus;
    note?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
    changedAt?: Prisma.DateTimeFilter<"ProjectStatusHistory"> | Date | string;
    changedById?: Prisma.StringNullableFilter<"ProjectStatusHistory"> | string | null;
};
export type ProjectStatusHistoryCreateWithoutProjectInput = {
    id?: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedBy?: Prisma.EmployeeCreateNestedOneWithoutStatusChangesMadeInput;
};
export type ProjectStatusHistoryUncheckedCreateWithoutProjectInput = {
    id?: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedById?: string | null;
};
export type ProjectStatusHistoryCreateOrConnectWithoutProjectInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput>;
};
export type ProjectStatusHistoryCreateManyProjectInputEnvelope = {
    data: Prisma.ProjectStatusHistoryCreateManyProjectInput | Prisma.ProjectStatusHistoryCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ProjectStatusHistoryUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ProjectStatusHistoryCreateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedCreateWithoutProjectInput>;
};
export type ProjectStatusHistoryUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateWithoutProjectInput, Prisma.ProjectStatusHistoryUncheckedUpdateWithoutProjectInput>;
};
export type ProjectStatusHistoryUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ProjectStatusHistoryScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateManyMutationInput, Prisma.ProjectStatusHistoryUncheckedUpdateManyWithoutProjectInput>;
};
export type ProjectStatusHistoryCreateManyChangedByInput = {
    id?: string;
    projectId: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
};
export type ProjectStatusHistoryUpdateWithoutChangedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutStatusHistoryNestedInput;
};
export type ProjectStatusHistoryUncheckedUpdateWithoutChangedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectStatusHistoryUncheckedUpdateManyWithoutChangedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectStatusHistoryCreateManyProjectInput = {
    id?: string;
    status: $Enums.ProjectStatus;
    note?: string | null;
    changedAt?: Date | string;
    changedById?: string | null;
};
export type ProjectStatusHistoryUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedBy?: Prisma.EmployeeUpdateOneWithoutStatusChangesMadeNestedInput;
};
export type ProjectStatusHistoryUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectStatusHistoryUncheckedUpdateManyWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    status?: Prisma.EnumProjectStatusFieldUpdateOperationsInput | $Enums.ProjectStatus;
    note?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    changedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    changedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ProjectStatusHistorySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    status?: boolean;
    note?: boolean;
    changedAt?: boolean;
    changedById?: boolean;
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectStatusHistory"]>;
export type ProjectStatusHistorySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    status?: boolean;
    note?: boolean;
    changedAt?: boolean;
    changedById?: boolean;
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectStatusHistory"]>;
export type ProjectStatusHistorySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    status?: boolean;
    note?: boolean;
    changedAt?: boolean;
    changedById?: boolean;
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectStatusHistory"]>;
export type ProjectStatusHistorySelectScalar = {
    id?: boolean;
    projectId?: boolean;
    status?: boolean;
    note?: boolean;
    changedAt?: boolean;
    changedById?: boolean;
};
export type ProjectStatusHistoryOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "projectId" | "status" | "note" | "changedAt" | "changedById", ExtArgs["result"]["projectStatusHistory"]>;
export type ProjectStatusHistoryInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
};
export type ProjectStatusHistoryIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
};
export type ProjectStatusHistoryIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    changedBy?: boolean | Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
};
export type $ProjectStatusHistoryPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ProjectStatusHistory";
    objects: {
        changedBy: Prisma.$EmployeePayload<ExtArgs> | null;
        project: Prisma.$ProjectPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        projectId: string;
        status: $Enums.ProjectStatus;
        note: string | null;
        changedAt: Date;
        changedById: string | null;
    }, ExtArgs["result"]["projectStatusHistory"]>;
    composites: {};
};
export type ProjectStatusHistoryGetPayload<S extends boolean | null | undefined | ProjectStatusHistoryDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload, S>;
export type ProjectStatusHistoryCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProjectStatusHistoryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProjectStatusHistoryCountAggregateInputType | true;
};
export interface ProjectStatusHistoryDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProjectStatusHistory'];
        meta: {
            name: 'ProjectStatusHistory';
        };
    };
    findUnique<T extends ProjectStatusHistoryFindUniqueArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProjectStatusHistoryFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProjectStatusHistoryFindFirstArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProjectStatusHistoryFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProjectStatusHistoryFindManyArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProjectStatusHistoryCreateArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryCreateArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProjectStatusHistoryCreateManyArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProjectStatusHistoryCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProjectStatusHistoryDeleteArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryDeleteArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProjectStatusHistoryUpdateArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryUpdateArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProjectStatusHistoryDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProjectStatusHistoryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProjectStatusHistoryUpdateManyArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProjectStatusHistoryUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProjectStatusHistoryUpsertArgs>(args: Prisma.SelectSubset<T, ProjectStatusHistoryUpsertArgs<ExtArgs>>): Prisma.Prisma__ProjectStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ProjectStatusHistoryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProjectStatusHistoryCountArgs>(args?: Prisma.Subset<T, ProjectStatusHistoryCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProjectStatusHistoryCountAggregateOutputType> : number>;
    aggregate<T extends ProjectStatusHistoryAggregateArgs>(args: Prisma.Subset<T, ProjectStatusHistoryAggregateArgs>): Prisma.PrismaPromise<GetProjectStatusHistoryAggregateType<T>>;
    groupBy<T extends ProjectStatusHistoryGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProjectStatusHistoryGroupByArgs['orderBy'];
    } : {
        orderBy?: ProjectStatusHistoryGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProjectStatusHistoryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProjectStatusHistoryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProjectStatusHistoryFieldRefs;
}
export interface Prisma__ProjectStatusHistoryClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    changedBy<T extends Prisma.ProjectStatusHistory$changedByArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectStatusHistory$changedByArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProjectStatusHistoryFieldRefs {
    readonly id: Prisma.FieldRef<"ProjectStatusHistory", 'String'>;
    readonly projectId: Prisma.FieldRef<"ProjectStatusHistory", 'String'>;
    readonly status: Prisma.FieldRef<"ProjectStatusHistory", 'ProjectStatus'>;
    readonly note: Prisma.FieldRef<"ProjectStatusHistory", 'String'>;
    readonly changedAt: Prisma.FieldRef<"ProjectStatusHistory", 'DateTime'>;
    readonly changedById: Prisma.FieldRef<"ProjectStatusHistory", 'String'>;
}
export type ProjectStatusHistoryFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
};
export type ProjectStatusHistoryFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
};
export type ProjectStatusHistoryFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectStatusHistoryFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectStatusHistoryFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectStatusHistoryCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryCreateInput, Prisma.ProjectStatusHistoryUncheckedCreateInput>;
};
export type ProjectStatusHistoryCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProjectStatusHistoryCreateManyInput | Prisma.ProjectStatusHistoryCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProjectStatusHistoryCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    data: Prisma.ProjectStatusHistoryCreateManyInput | Prisma.ProjectStatusHistoryCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ProjectStatusHistoryIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ProjectStatusHistoryUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateInput, Prisma.ProjectStatusHistoryUncheckedUpdateInput>;
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
};
export type ProjectStatusHistoryUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateManyMutationInput, Prisma.ProjectStatusHistoryUncheckedUpdateManyInput>;
    where?: Prisma.ProjectStatusHistoryWhereInput;
    limit?: number;
};
export type ProjectStatusHistoryUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateManyMutationInput, Prisma.ProjectStatusHistoryUncheckedUpdateManyInput>;
    where?: Prisma.ProjectStatusHistoryWhereInput;
    limit?: number;
    include?: Prisma.ProjectStatusHistoryIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ProjectStatusHistoryUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectStatusHistoryCreateInput, Prisma.ProjectStatusHistoryUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProjectStatusHistoryUpdateInput, Prisma.ProjectStatusHistoryUncheckedUpdateInput>;
};
export type ProjectStatusHistoryDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
    where: Prisma.ProjectStatusHistoryWhereUniqueInput;
};
export type ProjectStatusHistoryDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectStatusHistoryWhereInput;
    limit?: number;
};
export type ProjectStatusHistory$changedByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeOmit<ExtArgs> | null;
    include?: Prisma.EmployeeInclude<ExtArgs> | null;
    where?: Prisma.EmployeeWhereInput;
};
export type ProjectStatusHistoryDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectStatusHistorySelect<ExtArgs> | null;
    omit?: Prisma.ProjectStatusHistoryOmit<ExtArgs> | null;
    include?: Prisma.ProjectStatusHistoryInclude<ExtArgs> | null;
};
