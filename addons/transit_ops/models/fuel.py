from odoo import models, fields


class TransitFuel(models.Model):
    _name = 'transit.fuel'
    _description = 'Fuel Log'

    vehicle_id = fields.Many2one('transit.vehicle', string='Vehicle', required=True)
    liters = fields.Float(string='Fuel (Liters)', required=True)
    cost = fields.Float(string='Cost', required=True)
    date = fields.Date(string='Date', required=True)