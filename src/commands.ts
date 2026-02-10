export const COMMANDS = [
    {
        name: "color",
        description: "Manage your custom color role",
        options: [
            {
                name: "create",
                description: "Create a custom color role",
                type: 1,
                options: [
                    {
                        name: "color",
                        description: "Primary color (hex like #FF0000 or name like red)",
                        type: 3,
                        required: true,
                    },
                    {
                        name: "name",
                        description: 'Custom name for your role (default: "username\'s color")',
                        type: 3,
                        required: false,
                    },
                    {
                        name: "gradient_color",
                        description: "Secondary color for gradient (requires ROLE_ICONS)",
                        type: 3,
                        required: false,
                    },
                    {
                        name: "icon",
                        description: "Emoji or icon for the role (requires ROLE_ICONS)",
                        type: 3,
                        required: false,
                    },
                ],
            },
            {
                name: "edit",
                description: "Edit your custom color role",
                type: 1,
                options: [
                    {
                        name: "color",
                        description: "New primary color (hex like #FF0000 or name like red)",
                        type: 3,
                        required: false,
                    },
                    {
                        name: "gradient_color",
                        description: "New secondary color for gradient (requires ROLE_ICONS)",
                        type: 3,
                        required: false,
                    },
                    {
                        name: "icon",
                        description: "New emoji or icon for the role (requires ROLE_ICONS)",
                        type: 3,
                        required: false,
                    },
                ],
            },
            {
                name: "rename",
                description: "Rename your custom color role",
                type: 1,
                options: [
                    {
                        name: "name",
                        description: "New name for your role",
                        type: 3,
                        required: true,
                    },
                ],
            },
            {
                name: "delete",
                description: "Delete your custom color role",
                type: 1,
            },
        ],
    },
    {
        name: "config",
        description: "Configure bot settings (admin only)",
        options: [
            {
                name: "set-required-role",
                description: "Set the role required to create color roles",
                type: 1,
                options: [
                    {
                        name: "role",
                        description: "The role to require",
                        type: 8,
                        required: true,
                    },
                ],
            },
        ],
    },
];
