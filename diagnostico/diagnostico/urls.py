
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from productos.views import ProductoViewSet

router = routers.DefaultRouter()
router.register(r'productos', ProductoViewSet)
 
urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include(router.urls))
]
