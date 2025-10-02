export async function dynamicImport<T = any>(
  remoteName: string,
  exposedModule: string
): Promise<T> {
  // @ts-ignore
  const container = (window as any)[remoteName];
  const factory = await container.get(exposedModule);
  return factory();
}
