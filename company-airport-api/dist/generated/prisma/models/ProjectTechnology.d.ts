import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProjectTechnologyModel = runtime.Types.Result.DefaultSelection<Prisma.$ProjectTechnologyPayload>;
export type AggregateProjectTechnology = {
    _count: ProjectTechnologyCountAggregateOutputType | null;
    _min: ProjectTechnologyMinAggregateOutputType | null;
    _max: ProjectTechnologyMaxAggregateOutputType | null;
};
export type ProjectTechnologyMinAggregateOutputType = {
    projectId: string | null;
    technologyId: string | null;
    createdAt: Date | null;
};
export type ProjectTechnologyMaxAggregateOutputType = {
    projectId: string | null;
    technologyId: string | null;
    createdAt: Date | null;
};
export type ProjectTechnologyCountAggregateOutputType = {
    projectId: number;
    technologyId: number;
    createdAt: number;
    _all: number;
};
export type ProjectTechnologyMinAggregateInputType = {
    projectId?: true;
    technologyId?: true;
    createdAt?: true;
};
export type ProjectTechnologyMaxAggregateInputType = {
    projectId?: true;
    technologyId?: true;
    createdAt?: true;
};
export type ProjectTechnologyCountAggregateInputType = {
    projectId?: true;
    technologyId?: true;
    createdAt?: true;
    _all?: true;
};
export type ProjectTechnologyAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectTechnologyWhereInput;
    orderBy?: Prisma.ProjectTechnologyOrderByWithRelationInput | Prisma.ProjectTechnologyOrderByWithRelationInput[];
    cursor?: Prisma.ProjectTechnologyWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProjectTechnologyCountAggregateInputType;
    _min?: ProjectTechnologyMinAggregateInputType;
    _max?: ProjectTechnologyMaxAggregateInputType;
};
export type GetProjectTechnologyAggregateType<T extends ProjectTechnologyAggregateArgs> = {
    [P in keyof T & keyof AggregateProjectTechnology]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProjectTechnology[P]> : Prisma.GetScalarType<T[P], AggregateProjectTechnology[P]>;
};
export type ProjectTechnologyGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectTechnologyWhereInput;
    orderBy?: Prisma.ProjectTechnologyOrderByWithAggregationInput | Prisma.ProjectTechnologyOrderByWithAggregationInput[];
    by: Prisma.ProjectTechnologyScalarFieldEnum[] | Prisma.ProjectTechnologyScalarFieldEnum;
    having?: Prisma.ProjectTechnologyScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProjectTechnologyCountAggregateInputType | true;
    _min?: ProjectTechnologyMinAggregateInputType;
    _max?: ProjectTechnologyMaxAggregateInputType;
};
export type ProjectTechnologyGroupByOutputType = {
    projectId: string;
    technologyId: string;
    createdAt: Date;
    _count: ProjectTechnologyCountAggregateOutputType | null;
    _min: ProjectTechnologyMinAggregateOutputType | null;
    _max: ProjectTechnologyMaxAggregateOutputType | null;
};
export type GetProjectTechnologyGroupByPayload<T extends ProjectTechnologyGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProjectTechnologyGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProjectTechnologyGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProjectTechnologyGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProjectTechnologyGroupByOutputType[P]>;
}>>;
export type ProjectTechnologyWhereInput = {
    AND?: Prisma.ProjectTechnologyWhereInput | Prisma.ProjectTechnologyWhereInput[];
    OR?: Prisma.ProjectTechnologyWhereInput[];
    NOT?: Prisma.ProjectTechnologyWhereInput | Prisma.ProjectTechnologyWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    technologyId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"ProjectTechnology"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    technology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
};
export type ProjectTechnologyOrderByWithRelationInput = {
    projectId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    technology?: Prisma.TechnologyOrderByWithRelationInput;
};
export type ProjectTechnologyWhereUniqueInput = Prisma.AtLeast<{
    projectId_technologyId?: Prisma.ProjectTechnologyProjectIdTechnologyIdCompoundUniqueInput;
    AND?: Prisma.ProjectTechnologyWhereInput | Prisma.ProjectTechnologyWhereInput[];
    OR?: Prisma.ProjectTechnologyWhereInput[];
    NOT?: Prisma.ProjectTechnologyWhereInput | Prisma.ProjectTechnologyWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    technologyId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"ProjectTechnology"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    technology?: Prisma.XOR<Prisma.TechnologyScalarRelationFilter, Prisma.TechnologyWhereInput>;
}, "projectId_technologyId">;
export type ProjectTechnologyOrderByWithAggregationInput = {
    projectId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ProjectTechnologyCountOrderByAggregateInput;
    _max?: Prisma.ProjectTechnologyMaxOrderByAggregateInput;
    _min?: Prisma.ProjectTechnologyMinOrderByAggregateInput;
};
export type ProjectTechnologyScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProjectTechnologyScalarWhereWithAggregatesInput | Prisma.ProjectTechnologyScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProjectTechnologyScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProjectTechnologyScalarWhereWithAggregatesInput | Prisma.ProjectTechnologyScalarWhereWithAggregatesInput[];
    projectId?: Prisma.StringWithAggregatesFilter<"ProjectTechnology"> | string;
    technologyId?: Prisma.StringWithAggregatesFilter<"ProjectTechnology"> | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ProjectTechnology"> | Date | string;
};
export type ProjectTechnologyCreateInput = {
    createdAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutTechnologiesInput;
    technology: Prisma.TechnologyCreateNestedOneWithoutProjectsInput;
};
export type ProjectTechnologyUncheckedCreateInput = {
    projectId: string;
    technologyId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyUpdateInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutTechnologiesNestedInput;
    technology?: Prisma.TechnologyUpdateOneRequiredWithoutProjectsNestedInput;
};
export type ProjectTechnologyUncheckedUpdateInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyCreateManyInput = {
    projectId: string;
    technologyId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyUpdateManyMutationInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyUncheckedUpdateManyInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyListRelationFilter = {
    every?: Prisma.ProjectTechnologyWhereInput;
    some?: Prisma.ProjectTechnologyWhereInput;
    none?: Prisma.ProjectTechnologyWhereInput;
};
export type ProjectTechnologyOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProjectTechnologyProjectIdTechnologyIdCompoundUniqueInput = {
    projectId: string;
    technologyId: string;
};
export type ProjectTechnologyCountOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectTechnologyMaxOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectTechnologyMinOrderByAggregateInput = {
    projectId?: Prisma.SortOrder;
    technologyId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectTechnologyCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput> | Prisma.ProjectTechnologyCreateWithoutProjectInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput | Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
};
export type ProjectTechnologyUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput> | Prisma.ProjectTechnologyCreateWithoutProjectInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput | Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
};
export type ProjectTechnologyUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput> | Prisma.ProjectTechnologyCreateWithoutProjectInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput | Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    disconnect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    delete?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    update?: Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectTechnologyUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectTechnologyUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
};
export type ProjectTechnologyUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput> | Prisma.ProjectTechnologyCreateWithoutProjectInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput | Prisma.ProjectTechnologyCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    disconnect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    delete?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    update?: Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectTechnologyUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectTechnologyUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
};
export type ProjectTechnologyCreateNestedManyWithoutTechnologyInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.ProjectTechnologyCreateWithoutTechnologyInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyTechnologyInputEnvelope;
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
};
export type ProjectTechnologyUncheckedCreateNestedManyWithoutTechnologyInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.ProjectTechnologyCreateWithoutTechnologyInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyTechnologyInputEnvelope;
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
};
export type ProjectTechnologyUpdateManyWithoutTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.ProjectTechnologyCreateWithoutTechnologyInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput[];
    upsert?: Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutTechnologyInput | Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutTechnologyInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyTechnologyInputEnvelope;
    set?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    disconnect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    delete?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    update?: Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutTechnologyInput | Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutTechnologyInput[];
    updateMany?: Prisma.ProjectTechnologyUpdateManyWithWhereWithoutTechnologyInput | Prisma.ProjectTechnologyUpdateManyWithWhereWithoutTechnologyInput[];
    deleteMany?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
};
export type ProjectTechnologyUncheckedUpdateManyWithoutTechnologyNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput> | Prisma.ProjectTechnologyCreateWithoutTechnologyInput[] | Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput[];
    connectOrCreate?: Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput | Prisma.ProjectTechnologyCreateOrConnectWithoutTechnologyInput[];
    upsert?: Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutTechnologyInput | Prisma.ProjectTechnologyUpsertWithWhereUniqueWithoutTechnologyInput[];
    createMany?: Prisma.ProjectTechnologyCreateManyTechnologyInputEnvelope;
    set?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    disconnect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    delete?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    connect?: Prisma.ProjectTechnologyWhereUniqueInput | Prisma.ProjectTechnologyWhereUniqueInput[];
    update?: Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutTechnologyInput | Prisma.ProjectTechnologyUpdateWithWhereUniqueWithoutTechnologyInput[];
    updateMany?: Prisma.ProjectTechnologyUpdateManyWithWhereWithoutTechnologyInput | Prisma.ProjectTechnologyUpdateManyWithWhereWithoutTechnologyInput[];
    deleteMany?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
};
export type ProjectTechnologyCreateWithoutProjectInput = {
    createdAt?: Date | string;
    technology: Prisma.TechnologyCreateNestedOneWithoutProjectsInput;
};
export type ProjectTechnologyUncheckedCreateWithoutProjectInput = {
    technologyId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyCreateOrConnectWithoutProjectInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput>;
};
export type ProjectTechnologyCreateManyProjectInputEnvelope = {
    data: Prisma.ProjectTechnologyCreateManyProjectInput | Prisma.ProjectTechnologyCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ProjectTechnologyUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectTechnologyUpdateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedCreateWithoutProjectInput>;
};
export type ProjectTechnologyUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateWithoutProjectInput, Prisma.ProjectTechnologyUncheckedUpdateWithoutProjectInput>;
};
export type ProjectTechnologyUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ProjectTechnologyScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateManyMutationInput, Prisma.ProjectTechnologyUncheckedUpdateManyWithoutProjectInput>;
};
export type ProjectTechnologyScalarWhereInput = {
    AND?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
    OR?: Prisma.ProjectTechnologyScalarWhereInput[];
    NOT?: Prisma.ProjectTechnologyScalarWhereInput | Prisma.ProjectTechnologyScalarWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    technologyId?: Prisma.StringFilter<"ProjectTechnology"> | string;
    createdAt?: Prisma.DateTimeFilter<"ProjectTechnology"> | Date | string;
};
export type ProjectTechnologyCreateWithoutTechnologyInput = {
    createdAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutTechnologiesInput;
};
export type ProjectTechnologyUncheckedCreateWithoutTechnologyInput = {
    projectId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyCreateOrConnectWithoutTechnologyInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput>;
};
export type ProjectTechnologyCreateManyTechnologyInputEnvelope = {
    data: Prisma.ProjectTechnologyCreateManyTechnologyInput | Prisma.ProjectTechnologyCreateManyTechnologyInput[];
    skipDuplicates?: boolean;
};
export type ProjectTechnologyUpsertWithWhereUniqueWithoutTechnologyInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectTechnologyUpdateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedUpdateWithoutTechnologyInput>;
    create: Prisma.XOR<Prisma.ProjectTechnologyCreateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedCreateWithoutTechnologyInput>;
};
export type ProjectTechnologyUpdateWithWhereUniqueWithoutTechnologyInput = {
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateWithoutTechnologyInput, Prisma.ProjectTechnologyUncheckedUpdateWithoutTechnologyInput>;
};
export type ProjectTechnologyUpdateManyWithWhereWithoutTechnologyInput = {
    where: Prisma.ProjectTechnologyScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateManyMutationInput, Prisma.ProjectTechnologyUncheckedUpdateManyWithoutTechnologyInput>;
};
export type ProjectTechnologyCreateManyProjectInput = {
    technologyId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyUpdateWithoutProjectInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    technology?: Prisma.TechnologyUpdateOneRequiredWithoutProjectsNestedInput;
};
export type ProjectTechnologyUncheckedUpdateWithoutProjectInput = {
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyUncheckedUpdateManyWithoutProjectInput = {
    technologyId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyCreateManyTechnologyInput = {
    projectId: string;
    createdAt?: Date | string;
};
export type ProjectTechnologyUpdateWithoutTechnologyInput = {
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutTechnologiesNestedInput;
};
export type ProjectTechnologyUncheckedUpdateWithoutTechnologyInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologyUncheckedUpdateManyWithoutTechnologyInput = {
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectTechnologySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectTechnology"]>;
export type ProjectTechnologySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectTechnology"]>;
export type ProjectTechnologySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    projectId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectTechnology"]>;
export type ProjectTechnologySelectScalar = {
    projectId?: boolean;
    technologyId?: boolean;
    createdAt?: boolean;
};
export type ProjectTechnologyOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"projectId" | "technologyId" | "createdAt", ExtArgs["result"]["projectTechnology"]>;
export type ProjectTechnologyInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type ProjectTechnologyIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type ProjectTechnologyIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    technology?: boolean | Prisma.TechnologyDefaultArgs<ExtArgs>;
};
export type $ProjectTechnologyPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ProjectTechnology";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        technology: Prisma.$TechnologyPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        projectId: string;
        technologyId: string;
        createdAt: Date;
    }, ExtArgs["result"]["projectTechnology"]>;
    composites: {};
};
export type ProjectTechnologyGetPayload<S extends boolean | null | undefined | ProjectTechnologyDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload, S>;
export type ProjectTechnologyCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProjectTechnologyFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProjectTechnologyCountAggregateInputType | true;
};
export interface ProjectTechnologyDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProjectTechnology'];
        meta: {
            name: 'ProjectTechnology';
        };
    };
    findUnique<T extends ProjectTechnologyFindUniqueArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProjectTechnologyFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProjectTechnologyFindFirstArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProjectTechnologyFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProjectTechnologyFindManyArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProjectTechnologyCreateArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyCreateArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProjectTechnologyCreateManyArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProjectTechnologyCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProjectTechnologyDeleteArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyDeleteArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProjectTechnologyUpdateArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyUpdateArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProjectTechnologyDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProjectTechnologyDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProjectTechnologyUpdateManyArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProjectTechnologyUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProjectTechnologyUpsertArgs>(args: Prisma.SelectSubset<T, ProjectTechnologyUpsertArgs<ExtArgs>>): Prisma.Prisma__ProjectTechnologyClient<runtime.Types.Result.GetResult<Prisma.$ProjectTechnologyPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProjectTechnologyCountArgs>(args?: Prisma.Subset<T, ProjectTechnologyCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProjectTechnologyCountAggregateOutputType> : number>;
    aggregate<T extends ProjectTechnologyAggregateArgs>(args: Prisma.Subset<T, ProjectTechnologyAggregateArgs>): Prisma.PrismaPromise<GetProjectTechnologyAggregateType<T>>;
    groupBy<T extends ProjectTechnologyGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProjectTechnologyGroupByArgs['orderBy'];
    } : {
        orderBy?: ProjectTechnologyGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProjectTechnologyGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProjectTechnologyGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProjectTechnologyFieldRefs;
}
export interface Prisma__ProjectTechnologyClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    technology<T extends Prisma.TechnologyDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.TechnologyDefaultArgs<ExtArgs>>): Prisma.Prisma__TechnologyClient<runtime.Types.Result.GetResult<Prisma.$TechnologyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProjectTechnologyFieldRefs {
    readonly projectId: Prisma.FieldRef<"ProjectTechnology", 'String'>;
    readonly technologyId: Prisma.FieldRef<"ProjectTechnology", 'String'>;
    readonly createdAt: Prisma.FieldRef<"ProjectTechnology", 'DateTime'>;
}
export type ProjectTechnologyFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    where: Prisma.ProjectTechnologyWhereUniqueInput;
};
export type ProjectTechnologyFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    where: Prisma.ProjectTechnologyWhereUniqueInput;
};
export type ProjectTechnologyFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectTechnologyFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectTechnologyFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectTechnologyCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectTechnologyCreateInput, Prisma.ProjectTechnologyUncheckedCreateInput>;
};
export type ProjectTechnologyCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProjectTechnologyCreateManyInput | Prisma.ProjectTechnologyCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProjectTechnologyCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    data: Prisma.ProjectTechnologyCreateManyInput | Prisma.ProjectTechnologyCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ProjectTechnologyIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ProjectTechnologyUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateInput, Prisma.ProjectTechnologyUncheckedUpdateInput>;
    where: Prisma.ProjectTechnologyWhereUniqueInput;
};
export type ProjectTechnologyUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateManyMutationInput, Prisma.ProjectTechnologyUncheckedUpdateManyInput>;
    where?: Prisma.ProjectTechnologyWhereInput;
    limit?: number;
};
export type ProjectTechnologyUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectTechnologyUpdateManyMutationInput, Prisma.ProjectTechnologyUncheckedUpdateManyInput>;
    where?: Prisma.ProjectTechnologyWhereInput;
    limit?: number;
    include?: Prisma.ProjectTechnologyIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ProjectTechnologyUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    where: Prisma.ProjectTechnologyWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectTechnologyCreateInput, Prisma.ProjectTechnologyUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProjectTechnologyUpdateInput, Prisma.ProjectTechnologyUncheckedUpdateInput>;
};
export type ProjectTechnologyDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
    where: Prisma.ProjectTechnologyWhereUniqueInput;
};
export type ProjectTechnologyDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectTechnologyWhereInput;
    limit?: number;
};
export type ProjectTechnologyDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectTechnologySelect<ExtArgs> | null;
    omit?: Prisma.ProjectTechnologyOmit<ExtArgs> | null;
    include?: Prisma.ProjectTechnologyInclude<ExtArgs> | null;
};
