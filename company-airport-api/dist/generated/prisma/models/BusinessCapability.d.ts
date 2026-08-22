import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type BusinessCapabilityModel = runtime.Types.Result.DefaultSelection<Prisma.$BusinessCapabilityPayload>;
export type AggregateBusinessCapability = {
    _count: BusinessCapabilityCountAggregateOutputType | null;
    _min: BusinessCapabilityMinAggregateOutputType | null;
    _max: BusinessCapabilityMaxAggregateOutputType | null;
};
export type BusinessCapabilityMinAggregateOutputType = {
    id: string | null;
    name: string | null;
    slug: string | null;
    description: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type BusinessCapabilityMaxAggregateOutputType = {
    id: string | null;
    name: string | null;
    slug: string | null;
    description: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type BusinessCapabilityCountAggregateOutputType = {
    id: number;
    name: number;
    slug: number;
    description: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type BusinessCapabilityMinAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type BusinessCapabilityMaxAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type BusinessCapabilityCountAggregateInputType = {
    id?: true;
    name?: true;
    slug?: true;
    description?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type BusinessCapabilityAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BusinessCapabilityWhereInput;
    orderBy?: Prisma.BusinessCapabilityOrderByWithRelationInput | Prisma.BusinessCapabilityOrderByWithRelationInput[];
    cursor?: Prisma.BusinessCapabilityWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | BusinessCapabilityCountAggregateInputType;
    _min?: BusinessCapabilityMinAggregateInputType;
    _max?: BusinessCapabilityMaxAggregateInputType;
};
export type GetBusinessCapabilityAggregateType<T extends BusinessCapabilityAggregateArgs> = {
    [P in keyof T & keyof AggregateBusinessCapability]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateBusinessCapability[P]> : Prisma.GetScalarType<T[P], AggregateBusinessCapability[P]>;
};
export type BusinessCapabilityGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BusinessCapabilityWhereInput;
    orderBy?: Prisma.BusinessCapabilityOrderByWithAggregationInput | Prisma.BusinessCapabilityOrderByWithAggregationInput[];
    by: Prisma.BusinessCapabilityScalarFieldEnum[] | Prisma.BusinessCapabilityScalarFieldEnum;
    having?: Prisma.BusinessCapabilityScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: BusinessCapabilityCountAggregateInputType | true;
    _min?: BusinessCapabilityMinAggregateInputType;
    _max?: BusinessCapabilityMaxAggregateInputType;
};
export type BusinessCapabilityGroupByOutputType = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    _count: BusinessCapabilityCountAggregateOutputType | null;
    _min: BusinessCapabilityMinAggregateOutputType | null;
    _max: BusinessCapabilityMaxAggregateOutputType | null;
};
export type GetBusinessCapabilityGroupByPayload<T extends BusinessCapabilityGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<BusinessCapabilityGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof BusinessCapabilityGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], BusinessCapabilityGroupByOutputType[P]> : Prisma.GetScalarType<T[P], BusinessCapabilityGroupByOutputType[P]>;
}>>;
export type BusinessCapabilityWhereInput = {
    AND?: Prisma.BusinessCapabilityWhereInput | Prisma.BusinessCapabilityWhereInput[];
    OR?: Prisma.BusinessCapabilityWhereInput[];
    NOT?: Prisma.BusinessCapabilityWhereInput | Prisma.BusinessCapabilityWhereInput[];
    id?: Prisma.StringFilter<"BusinessCapability"> | string;
    name?: Prisma.StringFilter<"BusinessCapability"> | string;
    slug?: Prisma.StringFilter<"BusinessCapability"> | string;
    description?: Prisma.StringNullableFilter<"BusinessCapability"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"BusinessCapability"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"BusinessCapability"> | Date | string;
    projects?: Prisma.ProjectListRelationFilter;
};
export type BusinessCapabilityOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    projects?: Prisma.ProjectOrderByRelationAggregateInput;
};
export type BusinessCapabilityWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    slug?: string;
    AND?: Prisma.BusinessCapabilityWhereInput | Prisma.BusinessCapabilityWhereInput[];
    OR?: Prisma.BusinessCapabilityWhereInput[];
    NOT?: Prisma.BusinessCapabilityWhereInput | Prisma.BusinessCapabilityWhereInput[];
    name?: Prisma.StringFilter<"BusinessCapability"> | string;
    description?: Prisma.StringNullableFilter<"BusinessCapability"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"BusinessCapability"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"BusinessCapability"> | Date | string;
    projects?: Prisma.ProjectListRelationFilter;
}, "id" | "slug">;
export type BusinessCapabilityOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.BusinessCapabilityCountOrderByAggregateInput;
    _max?: Prisma.BusinessCapabilityMaxOrderByAggregateInput;
    _min?: Prisma.BusinessCapabilityMinOrderByAggregateInput;
};
export type BusinessCapabilityScalarWhereWithAggregatesInput = {
    AND?: Prisma.BusinessCapabilityScalarWhereWithAggregatesInput | Prisma.BusinessCapabilityScalarWhereWithAggregatesInput[];
    OR?: Prisma.BusinessCapabilityScalarWhereWithAggregatesInput[];
    NOT?: Prisma.BusinessCapabilityScalarWhereWithAggregatesInput | Prisma.BusinessCapabilityScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"BusinessCapability"> | string;
    name?: Prisma.StringWithAggregatesFilter<"BusinessCapability"> | string;
    slug?: Prisma.StringWithAggregatesFilter<"BusinessCapability"> | string;
    description?: Prisma.StringNullableWithAggregatesFilter<"BusinessCapability"> | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"BusinessCapability"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"BusinessCapability"> | Date | string;
};
export type BusinessCapabilityCreateInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectCreateNestedManyWithoutBusinessCapabilityInput;
};
export type BusinessCapabilityUncheckedCreateInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    projects?: Prisma.ProjectUncheckedCreateNestedManyWithoutBusinessCapabilityInput;
};
export type BusinessCapabilityUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectUpdateManyWithoutBusinessCapabilityNestedInput;
};
export type BusinessCapabilityUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    projects?: Prisma.ProjectUncheckedUpdateManyWithoutBusinessCapabilityNestedInput;
};
export type BusinessCapabilityCreateManyInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type BusinessCapabilityUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BusinessCapabilityUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BusinessCapabilityCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type BusinessCapabilityMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type BusinessCapabilityMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    name?: Prisma.SortOrder;
    slug?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type BusinessCapabilityNullableScalarRelationFilter = {
    is?: Prisma.BusinessCapabilityWhereInput | null;
    isNot?: Prisma.BusinessCapabilityWhereInput | null;
};
export type BusinessCapabilityCreateNestedOneWithoutProjectsInput = {
    create?: Prisma.XOR<Prisma.BusinessCapabilityCreateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.BusinessCapabilityCreateOrConnectWithoutProjectsInput;
    connect?: Prisma.BusinessCapabilityWhereUniqueInput;
};
export type BusinessCapabilityUpdateOneWithoutProjectsNestedInput = {
    create?: Prisma.XOR<Prisma.BusinessCapabilityCreateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.BusinessCapabilityCreateOrConnectWithoutProjectsInput;
    upsert?: Prisma.BusinessCapabilityUpsertWithoutProjectsInput;
    disconnect?: Prisma.BusinessCapabilityWhereInput | boolean;
    delete?: Prisma.BusinessCapabilityWhereInput | boolean;
    connect?: Prisma.BusinessCapabilityWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.BusinessCapabilityUpdateToOneWithWhereWithoutProjectsInput, Prisma.BusinessCapabilityUpdateWithoutProjectsInput>, Prisma.BusinessCapabilityUncheckedUpdateWithoutProjectsInput>;
};
export type BusinessCapabilityCreateWithoutProjectsInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type BusinessCapabilityUncheckedCreateWithoutProjectsInput = {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type BusinessCapabilityCreateOrConnectWithoutProjectsInput = {
    where: Prisma.BusinessCapabilityWhereUniqueInput;
    create: Prisma.XOR<Prisma.BusinessCapabilityCreateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedCreateWithoutProjectsInput>;
};
export type BusinessCapabilityUpsertWithoutProjectsInput = {
    update: Prisma.XOR<Prisma.BusinessCapabilityUpdateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedUpdateWithoutProjectsInput>;
    create: Prisma.XOR<Prisma.BusinessCapabilityCreateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedCreateWithoutProjectsInput>;
    where?: Prisma.BusinessCapabilityWhereInput;
};
export type BusinessCapabilityUpdateToOneWithWhereWithoutProjectsInput = {
    where?: Prisma.BusinessCapabilityWhereInput;
    data: Prisma.XOR<Prisma.BusinessCapabilityUpdateWithoutProjectsInput, Prisma.BusinessCapabilityUncheckedUpdateWithoutProjectsInput>;
};
export type BusinessCapabilityUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BusinessCapabilityUncheckedUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    name?: Prisma.StringFieldUpdateOperationsInput | string;
    slug?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BusinessCapabilityCountOutputType = {
    projects: number;
};
export type BusinessCapabilityCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    projects?: boolean | BusinessCapabilityCountOutputTypeCountProjectsArgs;
};
export type BusinessCapabilityCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilityCountOutputTypeSelect<ExtArgs> | null;
};
export type BusinessCapabilityCountOutputTypeCountProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectWhereInput;
};
export type BusinessCapabilitySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    projects?: boolean | Prisma.BusinessCapability$projectsArgs<ExtArgs>;
    _count?: boolean | Prisma.BusinessCapabilityCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["businessCapability"]>;
export type BusinessCapabilitySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["businessCapability"]>;
export type BusinessCapabilitySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["businessCapability"]>;
export type BusinessCapabilitySelectScalar = {
    id?: boolean;
    name?: boolean;
    slug?: boolean;
    description?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type BusinessCapabilityOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "name" | "slug" | "description" | "createdAt" | "updatedAt", ExtArgs["result"]["businessCapability"]>;
export type BusinessCapabilityInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    projects?: boolean | Prisma.BusinessCapability$projectsArgs<ExtArgs>;
    _count?: boolean | Prisma.BusinessCapabilityCountOutputTypeDefaultArgs<ExtArgs>;
};
export type BusinessCapabilityIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type BusinessCapabilityIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $BusinessCapabilityPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "BusinessCapability";
    objects: {
        projects: Prisma.$ProjectPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["businessCapability"]>;
    composites: {};
};
export type BusinessCapabilityGetPayload<S extends boolean | null | undefined | BusinessCapabilityDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload, S>;
export type BusinessCapabilityCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<BusinessCapabilityFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: BusinessCapabilityCountAggregateInputType | true;
};
export interface BusinessCapabilityDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['BusinessCapability'];
        meta: {
            name: 'BusinessCapability';
        };
    };
    findUnique<T extends BusinessCapabilityFindUniqueArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityFindUniqueArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends BusinessCapabilityFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends BusinessCapabilityFindFirstArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityFindFirstArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends BusinessCapabilityFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends BusinessCapabilityFindManyArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends BusinessCapabilityCreateArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityCreateArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends BusinessCapabilityCreateManyArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends BusinessCapabilityCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends BusinessCapabilityDeleteArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityDeleteArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends BusinessCapabilityUpdateArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityUpdateArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends BusinessCapabilityDeleteManyArgs>(args?: Prisma.SelectSubset<T, BusinessCapabilityDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends BusinessCapabilityUpdateManyArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends BusinessCapabilityUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends BusinessCapabilityUpsertArgs>(args: Prisma.SelectSubset<T, BusinessCapabilityUpsertArgs<ExtArgs>>): Prisma.Prisma__BusinessCapabilityClient<runtime.Types.Result.GetResult<Prisma.$BusinessCapabilityPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends BusinessCapabilityCountArgs>(args?: Prisma.Subset<T, BusinessCapabilityCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], BusinessCapabilityCountAggregateOutputType> : number>;
    aggregate<T extends BusinessCapabilityAggregateArgs>(args: Prisma.Subset<T, BusinessCapabilityAggregateArgs>): Prisma.PrismaPromise<GetBusinessCapabilityAggregateType<T>>;
    groupBy<T extends BusinessCapabilityGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: BusinessCapabilityGroupByArgs['orderBy'];
    } : {
        orderBy?: BusinessCapabilityGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, BusinessCapabilityGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBusinessCapabilityGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: BusinessCapabilityFieldRefs;
}
export interface Prisma__BusinessCapabilityClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    projects<T extends Prisma.BusinessCapability$projectsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.BusinessCapability$projectsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface BusinessCapabilityFieldRefs {
    readonly id: Prisma.FieldRef<"BusinessCapability", 'String'>;
    readonly name: Prisma.FieldRef<"BusinessCapability", 'String'>;
    readonly slug: Prisma.FieldRef<"BusinessCapability", 'String'>;
    readonly description: Prisma.FieldRef<"BusinessCapability", 'String'>;
    readonly createdAt: Prisma.FieldRef<"BusinessCapability", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"BusinessCapability", 'DateTime'>;
}
export type BusinessCapabilityFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where: Prisma.BusinessCapabilityWhereUniqueInput;
};
export type BusinessCapabilityFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where: Prisma.BusinessCapabilityWhereUniqueInput;
};
export type BusinessCapabilityFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where?: Prisma.BusinessCapabilityWhereInput;
    orderBy?: Prisma.BusinessCapabilityOrderByWithRelationInput | Prisma.BusinessCapabilityOrderByWithRelationInput[];
    cursor?: Prisma.BusinessCapabilityWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BusinessCapabilityScalarFieldEnum | Prisma.BusinessCapabilityScalarFieldEnum[];
};
export type BusinessCapabilityFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where?: Prisma.BusinessCapabilityWhereInput;
    orderBy?: Prisma.BusinessCapabilityOrderByWithRelationInput | Prisma.BusinessCapabilityOrderByWithRelationInput[];
    cursor?: Prisma.BusinessCapabilityWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BusinessCapabilityScalarFieldEnum | Prisma.BusinessCapabilityScalarFieldEnum[];
};
export type BusinessCapabilityFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where?: Prisma.BusinessCapabilityWhereInput;
    orderBy?: Prisma.BusinessCapabilityOrderByWithRelationInput | Prisma.BusinessCapabilityOrderByWithRelationInput[];
    cursor?: Prisma.BusinessCapabilityWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BusinessCapabilityScalarFieldEnum | Prisma.BusinessCapabilityScalarFieldEnum[];
};
export type BusinessCapabilityCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BusinessCapabilityCreateInput, Prisma.BusinessCapabilityUncheckedCreateInput>;
};
export type BusinessCapabilityCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.BusinessCapabilityCreateManyInput | Prisma.BusinessCapabilityCreateManyInput[];
    skipDuplicates?: boolean;
};
export type BusinessCapabilityCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    data: Prisma.BusinessCapabilityCreateManyInput | Prisma.BusinessCapabilityCreateManyInput[];
    skipDuplicates?: boolean;
};
export type BusinessCapabilityUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BusinessCapabilityUpdateInput, Prisma.BusinessCapabilityUncheckedUpdateInput>;
    where: Prisma.BusinessCapabilityWhereUniqueInput;
};
export type BusinessCapabilityUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.BusinessCapabilityUpdateManyMutationInput, Prisma.BusinessCapabilityUncheckedUpdateManyInput>;
    where?: Prisma.BusinessCapabilityWhereInput;
    limit?: number;
};
export type BusinessCapabilityUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BusinessCapabilityUpdateManyMutationInput, Prisma.BusinessCapabilityUncheckedUpdateManyInput>;
    where?: Prisma.BusinessCapabilityWhereInput;
    limit?: number;
};
export type BusinessCapabilityUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where: Prisma.BusinessCapabilityWhereUniqueInput;
    create: Prisma.XOR<Prisma.BusinessCapabilityCreateInput, Prisma.BusinessCapabilityUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.BusinessCapabilityUpdateInput, Prisma.BusinessCapabilityUncheckedUpdateInput>;
};
export type BusinessCapabilityDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
    where: Prisma.BusinessCapabilityWhereUniqueInput;
};
export type BusinessCapabilityDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BusinessCapabilityWhereInput;
    limit?: number;
};
export type BusinessCapability$projectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type BusinessCapabilityDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BusinessCapabilitySelect<ExtArgs> | null;
    omit?: Prisma.BusinessCapabilityOmit<ExtArgs> | null;
    include?: Prisma.BusinessCapabilityInclude<ExtArgs> | null;
};
