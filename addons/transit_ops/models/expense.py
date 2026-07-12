from odoo import models, fields


class TransitExpense(models.Model):
    _name = 'transit.expense'
    _description = 'Vehicle Expense'

    vehicle_id = fields.Many2one(
        'transit.vehicle',
        string='Vehicle',
        required=True
    )

    expense_type = fields.Char(
        string='Expense Type',
        required=True
    )

    amount = fields.Float(
        string='Amount',
        required=True
    )

    date = fields.Date(
        string='Date',
        required=True
    )