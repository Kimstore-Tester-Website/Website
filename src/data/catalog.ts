/**
 * This is the catalog snapshot already present in the original repository.
 * It is only a local UI preview, not an authoritative production catalog.
 * Replace this source with the shared storefront catalog contract when it is
 * supplied by the Kim Store backend. Do not use this array for order checks.
 */
export type Product = {
    id: string
    name: string
    category: string
    description: string
    price: number
    stock: number
    featured?: boolean
}

export const catalogSnapshot: readonly Product[] = [
    {
        id: 'auto-farming-premium',
        name: 'Auto Farming Premium',
        category: 'Auto Farming',
        description: 'Automation tool for farming in Growtopia.',
        price: 35000,
        stock: 24,
        featured: true,
    },
    {
        id: 'auto-leveling',
        name: 'Auto Leveling',
        category: 'Auto Farming',
        description: 'Automated leveling tool for Growtopia.',
        price: 25000,
        stock: 12,
    },
    {
        id: 'world-scanner',
        name: 'World Scanner',
        category: 'Tools',
        description: 'Utility tool for scanning Growtopia worlds.',
        price: 15000,
        stock: 8,
    },
    {
        id: 'collect-lock',
        name: 'Collect Lock',
        category: 'Currency',
        description: 'Growtopia lock collection service.',
        price: 10000,
        stock: 150,
    },
    {
        id: 'auto-farm-basic',
        name: 'Auto Farm Basic',
        category: 'Auto Farming',
        description: 'Basic automation tool for Growtopia farming.',
        price: 20000,
        stock: 0,
    },
    {
        id: 'world-utility-pack',
        name: 'World Utility Pack',
        category: 'World Services',
        description: 'Utility tools for managing Growtopia worlds.',
        price: 45000,
        stock: 5,
    },
]

export const categories = [
    'All products',
    'Auto Farming',
    'Tools',
    'Currency',
    'World Services',
] as const
