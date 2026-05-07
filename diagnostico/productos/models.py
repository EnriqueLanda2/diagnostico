from django.db import models

# Create your models here.

class Producto(models.Model):

    nombre = models.CharField(max_length=50)
    precio = models.FloatField(default=0.0)
    descripcion = models.CharField(max_length=150)
    stock = models.IntegerField(default=0)
