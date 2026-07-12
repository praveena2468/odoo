{
    'name': 'TransitOps',
    'version': '1.0',
    'summary': 'Smart Transport Operations Platform',
    'author': 'Team TransitOps',
    'category': 'Operations',
    'depends': ['base'],
    'data': [
        'security/ir.model.access.csv',

        # Menus
        'views/menu.xml',

        # Member 1
        'views/vehicle_views.xml',

        # Member 2
        'views/driver_views.xml',

        # Member 3
        'views/trip_views.xml',

        # Member 4
        'views/maintenance_views.xml',
        'views/fuel_views.xml',
        'views/expense_views.xml',
        'views/driver_views.xml',
        'views/dashboard_views.xml',
    ],
    'installable': True,
    'application': True,
}