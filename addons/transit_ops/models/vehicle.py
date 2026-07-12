from odoo import models, fields, api
from odoo.exceptions import ValidationError


class TransitVehicle(models.Model):
    _name = 'transit.vehicle'
    _description = 'Transit Vehicle'
    _rec_name = 'vehicle_name'

    registration_number = fields.Char(
        string="Registration Number",
        required=True
    )

    vehicle_name = fields.Char(
        string="Vehicle Name / Model",
        required=True
    )

    vehicle_type = fields.Selection([
        ('truck', 'Truck'),
        ('van', 'Van'),
        ('mini_truck', 'Mini Truck'),
        ('pickup', 'Pickup'),
        ('car', 'Car'),
    ], string="Vehicle Type", required=True)

    max_load_capacity = fields.Float(
        string="Maximum Load Capacity (Kg)",
        required=True
    )

    odometer = fields.Float(
        string="Odometer (Km)",
        required=True
    )

    acquisition_cost = fields.Float(
        string="Acquisition Cost",
        required=True
    )

    status = fields.Selection([
        ('available', 'Available'),
        ('on_trip', 'On Trip'),
        ('in_shop', 'In Shop'),
        ('retired', 'Retired'),
    ],
        string="Status",
        default='available',
        required=True
    )

    vehicle_image = fields.Binary(
        string="Vehicle Image"
    )

    image_filename = fields.Char(
        string="Image Filename"
    )

    _sql_constraints = [
        (
            'registration_number_unique',
            'unique(registration_number)',
            'Registration Number already exists!'
        )
    ]

    @api.constrains('max_load_capacity')
    def _check_capacity(self):
        for record in self:
            if record.max_load_capacity <= 0:
                raise ValidationError(
                    "Maximum Load Capacity must be greater than 0."
                )

    @api.constrains('odometer')
    def _check_odometer(self):
        for record in self:
            if record.odometer < 0:
                raise ValidationError(
                    "Odometer cannot be negative."
                )

    @api.constrains('acquisition_cost')
    def _check_cost(self):
        for record in self:
            if record.acquisition_cost < 0:
                raise ValidationError(
                    "Acquisition Cost cannot be negative."
                )