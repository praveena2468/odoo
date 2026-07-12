from odoo import models, fields, api


class TransitMaintenance(models.Model):
    _name = 'transit.maintenance'
    _description = 'Vehicle Maintenance'

    vehicle_id = fields.Many2one(
        'transit.vehicle',
        string='Vehicle',
        required=True
    )

    maintenance_type = fields.Char(
        string='Maintenance Type',
        required=True
    )

    date = fields.Date(
        string='Date',
        required=True
    )

    cost = fields.Float(
        string='Cost'
    )

    status = fields.Selection([
        ('open', 'Open'),
        ('closed', 'Closed')
    ], default='open')

    @api.onchange('status')
    def _onchange_status(self):
        if self.vehicle_id:
            if self.status == 'open':
                self.vehicle_id.status = 'in_shop'
            elif self.status == 'closed':
                self.vehicle_id.status = 'available'