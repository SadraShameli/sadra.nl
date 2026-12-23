export type Translated<Source> = {
    readonly [Key in keyof Source]: Source[Key] extends string
        ? string
        : Translated<Source[Key]>;
};
