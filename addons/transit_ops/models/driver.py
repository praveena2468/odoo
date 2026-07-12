from odoo import models, fields


class TransitDriver(models.Model):
    _name = 'transit.driver'
    _description = 'Driver Details'

    name = fields.Char(
        string='Driver Name',
        required=True
    )

    phone = fields.Char(
        string='Phone Number'
    )

    license_number = fields.Char(
        string='License Number',
        required=True
    )

    license_expiry = fields.Date(
        string='License Expiry Date'
    )

    status = fields.Selection([
        ('available', 'Available'),
        ('on_trip', 'On Trip'),
        ('break', 'Break'),
        ('offline', 'Offline')
    ],
        string='Driver Status',
        default='available'
    )

    safety_score = fields.Float(
        string='Safety Score'
    )