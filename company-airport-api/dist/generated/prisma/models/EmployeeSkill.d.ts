import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type EmployeeSkillModel = runtime.Types.Result.DefaultSelection<Prisma.$EmployeeSkillPayload>;
export type AggregateEmployeeSkill = {
    _count: EmployeeSkillCountAggregateOutputType | null;
    _avg: EmployeeSkillAvgAggregateOutputType | null;
    _sum: EmployeeSkillSumAggregateOutputType | null;
    _min: EmployeeSkillMinAggregateOutputType | null;
    _max: EmployeeSkillMaxAggregateOutputType | null;
};
export type EmployeeSkillAvgAggregateOutputType = {
    proficiency: number | null;
};
export type EmployeeSkillSumAggregateOutputType = {
    proficiency: number | null;
};
export type EmployeeSkillMinAggregateOutputType = {
    id: string | null;
    employeeId: string | null;
    name: string | null;
    proficiency: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type EmployeeSkillMaxAggregateOutputType = {
    id: string | null;
    employeeId: string | null;
    name: string | null;
    proficiency: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type EmployeeSkillCountAggregateOutputType = {
    id: number;
    employeeId: number;
    name: number;
    proficiency: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type EmployeeSkillAvgAggregateInputType = {
    proficiency?: true;
};
export type EmployeeSkillSumAggregateInputType = {
    proficiency?: true;
};
export type EmployeeSkillMinAggregateInputType = {
    id?: true;
    employeeId?: true;
    name?: true;
    proficiency?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type EmployeeSkillMaxAggregateInputType = {
    id?: true;
    employeeId?: true;
    name?: true;
    proficiency?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type EmployeeSkillCountAggregateInputType = {
    id?: true;
    employeeId?: true;
    name?: true;
    proficiency?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type EmployeeSkillAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeSkillWhereInput;
    orderBy?: Prisma.EmployeeSkillOrderByWithRelationInput | Prisma.EmployeeSkillOrderByWithRelationInput[];
    cursor?: Prisma.EmployeeSkillWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | EmployeeSkillCountAggregateInputType;
    _avg?: EmployeeSkillAvgAggregateInputType;
    _sum?: EmployeeSkillSumAggregateInputType;
    _min?: EmployeeSkillMinAggregateInputType;
    _max?: EmployeeSkillMaxAggregateInputType;
};
export type GetEmployeeSkillAggregateType<T extends EmployeeSkillAggregateArgs> = {
    [P in keyof T & keyof AggregateEmployeeSkill]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateEmployeeSkill[P]> : Prisma.GetScalarType<T[P], AggregateEmployeeSkill[P]>;
};
export type EmployeeSkillGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeSkillWhereInput;
    orderBy?: Prisma.EmployeeSkillOrderByWithAggregationInput | Prisma.EmployeeSkillOrderByWithAggregationInput[];
    by: Prisma.EmployeeSkillScalarFieldEnum[] | Prisma.EmployeeSkillScalarFieldEnum;
    having?: Prisma.EmployeeSkillScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: EmployeeSkillCountAggregateInputType | true;
    _avg?: EmployeeSkillAvgAggregateInputType;
    _sum?: EmployeeSkillSumAggregateInputType;
    _min?: EmployeeSkillMinAggregateInputType;
    _max?: EmployeeSkillMaxAggregateInputType;
};
export type EmployeeSkillGroupByOutputType = {
    id: string;
    employeeId: string;
    name: string;
    proficiency: number;
    createdAt: Date;
    updatedAt: Date;
    _count: EmployeeSkillCountAggregateOutputType | null;
    _avg: EmployeeSkillAvgAggregateOutputType | null;
    _sum: EmployeeSkillSumAggregateOutputType | null;
    _min: EmployeeSkillMinAggregateOutputType | null;
    _max: EmployeeSkillMaxAggregateOutputType | null;
};
export type GetEmployeeSkillGroupByPayload<T extends EmployeeSkillGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<EmployeeSkillGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof EmployeeSkillGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], EmployeeSkillGroupByOutputType[P]> : Prisma.GetScalarType<T[P], EmployeeSkillGroupByOutputType[P]>;
}>>;
export type EmployeeSkillWhereInput = {
    AND?: Prisma.EmployeeSkillWhereInput | Prisma.EmployeeSkillWhereInput[];
    OR?: Prisma.EmployeeSkillWhereInput[];
    NOT?: Prisma.EmployeeSkillWhereInput | Prisma.EmployeeSkillWhereInput[];
    id?: Prisma.StringFilter<"EmployeeSkill"> | string;
    employeeId?: Prisma.StringFilter<"EmployeeSkill"> | string;
    name?: Prisma.StringFilter<"EmployeeSkill"> | string;
    proficiency?: Prisma.IntFilter<"EmployeeSkill"> | number;
    createdAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
};
export type EmployeeSkillOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    proficiency?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    employee?: Prisma.EmployeeOrderByWithRelationInput;
};
export type EmployeeSkillWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    employeeId_name?: Prisma.EmployeeSkillEmployeeIdNameCompoundUniqueInput;
    AND?: Prisma.EmployeeSkillWhereInput | Prisma.EmployeeSkillWhereInput[];
    OR?: Prisma.EmployeeSkillWhereInput[];
    NOT?: Prisma.EmployeeSkillWhereInput | Prisma.EmployeeSkillWhereInput[];
    employeeId?: Prisma.StringFilter<"EmployeeSkill"> | string;
    name?: Prisma.StringFilter<"EmployeeSkill"> | string;
    proficiency?: Prisma.IntFilter<"EmployeeSkill"> | number;
    createdAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
}, "id" | "employeeId_name">;
export type EmployeeSkillOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    proficiency?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.EmployeeSkillCountOrderByAggregateInput;
    _avg?: Prisma.EmployeeSkillAvgOrderByAggregateInput;
    _max?: Prisma.EmployeeSkillMaxOrderByAggregateInput;
    _min?: Prisma.EmployeeSkillMinOrderByAggregateInput;
    _sum?: Prisma.EmployeeSkillSumOrderByAggregateInput;
};
export type EmployeeSkillScalarWhereWithAggregatesInput = {
    AND?: Prisma.EmployeeSkillScalarWhereWithAggregatesInput | Prisma.EmployeeSkillScalarWhereWithAggregatesInput[];
    OR?: Prisma.EmployeeSkillScalarWhereWithAggregatesInput[];
    NOT?: Prisma.EmployeeSkillScalarWhereWithAggregatesInput | Prisma.EmployeeSkillScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"EmployeeSkill"> | string;
    employeeId?: Prisma.StringWithAggregatesFilter<"EmployeeSkill"> | string;
    name?: Prisma.StringWithAggregatesFilter<"EmployeeSkill"> | string;
    proficiency?: Prisma.IntWithAggregatesFilter<"EmployeeSkill"> | number;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"EmployeeSkill"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"EmployeeSkill"> | Date | string;
};
export type EmployeeSkillCreateInput = {
    id?: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    employee: Prisma.EmployeeCreateNestedOneWithoutSkillsInput;
};
export type EmployeeSkillUncheckedCreateInput = {
    id?: string;
    employeeId: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeSkillUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    employee?: Prisma.EmployeeUpdateOneRequiredWithoutSkillsNestedInput;
};
export type EmployeeSkillUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillCreateManyInput = {
    id?: string;
    employeeId: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeSkillUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    employeeId?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillListRelationFilter = {
    every?: Prisma.EmployeeSkillWhereInput;
    some?: Prisma.EmployeeSkillWhereInput;
    none?: Prisma.EmployeeSkillWhereInput;
};
export type EmployeeSkillOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type EmployeeSkillEmployeeIdNameCompoundUniqueInput = {
    employeeId: string;
    name: string;
};
export type EmployeeSkillCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    proficiency?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeSkillAvgOrderByAggregateInput = {
    proficiency?: Prisma.SortOrder;
};
export type EmployeeSkillMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    proficiency?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeSkillMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    proficiency?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type EmployeeSkillSumOrderByAggregateInput = {
    proficiency?: Prisma.SortOrder;
};
export type EmployeeSkillCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput> | Prisma.EmployeeSkillCreateWithoutEmployeeInput[] | Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput | Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.EmployeeSkillCreateManyEmployeeInputEnvelope;
    connect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
};
export type EmployeeSkillUncheckedCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput> | Prisma.EmployeeSkillCreateWithoutEmployeeInput[] | Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput | Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.EmployeeSkillCreateManyEmployeeInputEnvelope;
    connect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
};
export type EmployeeSkillUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput> | Prisma.EmployeeSkillCreateWithoutEmployeeInput[] | Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput | Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.EmployeeSkillUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.EmployeeSkillUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.EmployeeSkillCreateManyEmployeeInputEnvelope;
    set?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    disconnect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    delete?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    connect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    update?: Prisma.EmployeeSkillUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.EmployeeSkillUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.EmployeeSkillUpdateManyWithWhereWithoutEmployeeInput | Prisma.EmployeeSkillUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.EmployeeSkillScalarWhereInput | Prisma.EmployeeSkillScalarWhereInput[];
};
export type EmployeeSkillUncheckedUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput> | Prisma.EmployeeSkillCreateWithoutEmployeeInput[] | Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput | Prisma.EmployeeSkillCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.EmployeeSkillUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.EmployeeSkillUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.EmployeeSkillCreateManyEmployeeInputEnvelope;
    set?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    disconnect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    delete?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    connect?: Prisma.EmployeeSkillWhereUniqueInput | Prisma.EmployeeSkillWhereUniqueInput[];
    update?: Prisma.EmployeeSkillUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.EmployeeSkillUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.EmployeeSkillUpdateManyWithWhereWithoutEmployeeInput | Prisma.EmployeeSkillUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.EmployeeSkillScalarWhereInput | Prisma.EmployeeSkillScalarWhereInput[];
};
export type EmployeeSkillCreateWithoutEmployeeInput = {
    id?: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeSkillUncheckedCreateWithoutEmployeeInput = {
    id?: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeSkillCreateOrConnectWithoutEmployeeInput = {
    where: Prisma.EmployeeSkillWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput>;
};
export type EmployeeSkillCreateManyEmployeeInputEnvelope = {
    data: Prisma.EmployeeSkillCreateManyEmployeeInput | Prisma.EmployeeSkillCreateManyEmployeeInput[];
    skipDuplicates?: boolean;
};
export type EmployeeSkillUpsertWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.EmployeeSkillWhereUniqueInput;
    update: Prisma.XOR<Prisma.EmployeeSkillUpdateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedUpdateWithoutEmployeeInput>;
    create: Prisma.XOR<Prisma.EmployeeSkillCreateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedCreateWithoutEmployeeInput>;
};
export type EmployeeSkillUpdateWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.EmployeeSkillWhereUniqueInput;
    data: Prisma.XOR<Prisma.EmployeeSkillUpdateWithoutEmployeeInput, Prisma.EmployeeSkillUncheckedUpdateWithoutEmployeeInput>;
};
export type EmployeeSkillUpdateManyWithWhereWithoutEmployeeInput = {
    where: Prisma.EmployeeSkillScalarWhereInput;
    data: Prisma.XOR<Prisma.EmployeeSkillUpdateManyMutationInput, Prisma.EmployeeSkillUncheckedUpdateManyWithoutEmployeeInput>;
};
export type EmployeeSkillScalarWhereInput = {
    AND?: Prisma.EmployeeSkillScalarWhereInput | Prisma.EmployeeSkillScalarWhereInput[];
    OR?: Prisma.EmployeeSkillScalarWhereInput[];
    NOT?: Prisma.EmployeeSkillScalarWhereInput | Prisma.EmployeeSkillScalarWhereInput[];
    id?: Prisma.StringFilter<"EmployeeSkill"> | string;
    employeeId?: Prisma.StringFilter<"EmployeeSkill"> | string;
    name?: Prisma.StringFilter<"EmployeeSkill"> | string;
    proficiency?: Prisma.IntFilter<"EmployeeSkill"> | number;
    createdAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"EmployeeSkill"> | Date | string;
};
export type EmployeeSkillCreateManyEmployeeInput = {
    id?: string;
    name: string;
    proficiency: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type EmployeeSkillUpdateWithoutEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillUncheckedUpdateWithoutEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillUncheckedUpdateManyWithoutEmployeeInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    proficiency?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type EmployeeSkillSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    employeeId?: boolean;
    name?: boolean;
    proficiency?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["employeeSkill"]>;
export type EmployeeSkillSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    employeeId?: boolean;
    name?: boolean;
    proficiency?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["employeeSkill"]>;
export type EmployeeSkillSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    employeeId?: boolean;
    name?: boolean;
    proficiency?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["employeeSkill"]>;
export type EmployeeSkillSelectScalar = {
    id?: boolean;
    employeeId?: boolean;
    name?: boolean;
    proficiency?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type EmployeeSkillOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "employeeId" | "name" | "proficiency" | "createdAt" | "updatedAt", ExtArgs["result"]["employeeSkill"]>;
export type EmployeeSkillInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type EmployeeSkillIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type EmployeeSkillIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type $EmployeeSkillPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "EmployeeSkill";
    objects: {
        employee: Prisma.$EmployeePayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        employeeId: string;
        name: string;
        proficiency: number;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["employeeSkill"]>;
    composites: {};
};
export type EmployeeSkillGetPayload<S extends boolean | null | undefined | EmployeeSkillDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload, S>;
export type EmployeeSkillCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<EmployeeSkillFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: EmployeeSkillCountAggregateInputType | true;
};
export interface EmployeeSkillDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['EmployeeSkill'];
        meta: {
            name: 'EmployeeSkill';
        };
    };
    findUnique<T extends EmployeeSkillFindUniqueArgs>(args: Prisma.SelectSubset<T, EmployeeSkillFindUniqueArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends EmployeeSkillFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, EmployeeSkillFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends EmployeeSkillFindFirstArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillFindFirstArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends EmployeeSkillFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends EmployeeSkillFindManyArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends EmployeeSkillCreateArgs>(args: Prisma.SelectSubset<T, EmployeeSkillCreateArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends EmployeeSkillCreateManyArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends EmployeeSkillCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends EmployeeSkillDeleteArgs>(args: Prisma.SelectSubset<T, EmployeeSkillDeleteArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends EmployeeSkillUpdateArgs>(args: Prisma.SelectSubset<T, EmployeeSkillUpdateArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends EmployeeSkillDeleteManyArgs>(args?: Prisma.SelectSubset<T, EmployeeSkillDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends EmployeeSkillUpdateManyArgs>(args: Prisma.SelectSubset<T, EmployeeSkillUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends EmployeeSkillUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, EmployeeSkillUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends EmployeeSkillUpsertArgs>(args: Prisma.SelectSubset<T, EmployeeSkillUpsertArgs<ExtArgs>>): Prisma.Prisma__EmployeeSkillClient<runtime.Types.Result.GetResult<Prisma.$EmployeeSkillPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends EmployeeSkillCountArgs>(args?: Prisma.Subset<T, EmployeeSkillCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], EmployeeSkillCountAggregateOutputType> : number>;
    aggregate<T extends EmployeeSkillAggregateArgs>(args: Prisma.Subset<T, EmployeeSkillAggregateArgs>): Prisma.PrismaPromise<GetEmployeeSkillAggregateType<T>>;
    groupBy<T extends EmployeeSkillGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: EmployeeSkillGroupByArgs['orderBy'];
    } : {
        orderBy?: EmployeeSkillGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, EmployeeSkillGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmployeeSkillGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: EmployeeSkillFieldRefs;
}
export interface Prisma__EmployeeSkillClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    employee<T extends Prisma.EmployeeDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.EmployeeDefaultArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface EmployeeSkillFieldRefs {
    readonly id: Prisma.FieldRef<"EmployeeSkill", 'String'>;
    readonly employeeId: Prisma.FieldRef<"EmployeeSkill", 'String'>;
    readonly name: Prisma.FieldRef<"EmployeeSkill", 'String'>;
    readonly proficiency: Prisma.FieldRef<"EmployeeSkill", 'Int'>;
    readonly createdAt: Prisma.FieldRef<"EmployeeSkill", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"EmployeeSkill", 'DateTime'>;
}
export type EmployeeSkillFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    where: Prisma.EmployeeSkillWhereUniqueInput;
};
export type EmployeeSkillFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    where: Prisma.EmployeeSkillWhereUniqueInput;
};
export type EmployeeSkillFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type EmployeeSkillFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type EmployeeSkillFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type EmployeeSkillCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeSkillCreateInput, Prisma.EmployeeSkillUncheckedCreateInput>;
};
export type EmployeeSkillCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.EmployeeSkillCreateManyInput | Prisma.EmployeeSkillCreateManyInput[];
    skipDuplicates?: boolean;
};
export type EmployeeSkillCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    data: Prisma.EmployeeSkillCreateManyInput | Prisma.EmployeeSkillCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.EmployeeSkillIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type EmployeeSkillUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeSkillUpdateInput, Prisma.EmployeeSkillUncheckedUpdateInput>;
    where: Prisma.EmployeeSkillWhereUniqueInput;
};
export type EmployeeSkillUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.EmployeeSkillUpdateManyMutationInput, Prisma.EmployeeSkillUncheckedUpdateManyInput>;
    where?: Prisma.EmployeeSkillWhereInput;
    limit?: number;
};
export type EmployeeSkillUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EmployeeSkillUpdateManyMutationInput, Prisma.EmployeeSkillUncheckedUpdateManyInput>;
    where?: Prisma.EmployeeSkillWhereInput;
    limit?: number;
    include?: Prisma.EmployeeSkillIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type EmployeeSkillUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    where: Prisma.EmployeeSkillWhereUniqueInput;
    create: Prisma.XOR<Prisma.EmployeeSkillCreateInput, Prisma.EmployeeSkillUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.EmployeeSkillUpdateInput, Prisma.EmployeeSkillUncheckedUpdateInput>;
};
export type EmployeeSkillDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
    where: Prisma.EmployeeSkillWhereUniqueInput;
};
export type EmployeeSkillDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EmployeeSkillWhereInput;
    limit?: number;
};
export type EmployeeSkillDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EmployeeSkillSelect<ExtArgs> | null;
    omit?: Prisma.EmployeeSkillOmit<ExtArgs> | null;
    include?: Prisma.EmployeeSkillInclude<ExtArgs> | null;
};
