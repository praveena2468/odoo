{
    'name': 'TransitOps',
    'version': '1.0',
    'summary': 'Smart Transport Operations Platform',
    'author': 'Team TransitOps',
    'category': 'Operations',
    'depends': ['base'],
    'data': [
        'security/ir.model.access.csv',
        'views/menu.xml',
        'views/maintenance_views.xml',
        'views/fuel_views.xml',
        'views/expense_views.xml',
        'views/driver_views.xml',
        'views/dashboard_views.xml',
    ],
    'installable': True,
    'application': True,
}