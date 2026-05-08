-----------------------------Diagnostico django---------------------------------------------------------

Proyecto realizado en django, el cual se conecta a una base de datos mysql, donde haremos un crud para gestionar productos.

Se utilizo Django, NestJS y MySQL para el desarrollo del proyecto.

#--------------------------------------------------------------------------------------------------------

# Estructura del proyecto

/diagnostico
│
├──
│   ├──venv                        # Entorno virtual
│   │
│   ├──manage.py                   # Script principal de Django
│   │
│   ├──diagnostico/                 # Configuración del proyecto
│   │   ├──settings.py             # Ajustes del proyecto
│   │   ├──urls.py                 # URLs del proyecto
│   │   ├──wsgi.py
│   │   └──asgi.py
│   │
│   ├──productos/                  # Aplicación de productos
│   │   ├──migrations/
│   │   ├──models.py               # Modelos de datos
│   │   ├──serializers.py          # Serializadores para API
│   │   ├──views.py                # Vistas (controladores)
│   │   ├──urls.py                 # URLs de la aplicación
│   │   └──admin.py
│   │
│   ├──templates/                  # Plantillas HTML
│   │   └──productos/
│   │       ├──lista_productos.html
│   │       ├──detalle_producto.html
│   │       └──base.html
│   │
│   ├──static/                     # Archivos estáticos
│   │   └──productos/
│   │       └──css/
│   │           └──style.css
│   │
│   ├──db.mysql                  # Base de datos MySQL (desarrollo)
│   │
│   └──requirements.txt            # Dependencias del proyecto
│
└──README.md                       # Documentación del proyecto
-------------------------------------------------------------------------------------------

# Como ejecutar el proyecto backend (django):

1- Abrir una terminal en la carpeta del proyecto.
    pip install django djangorestframework mysqlclient
    python manage.py runserver

2- Ejecutar los comandos de migracion
    python manage.py makemigrations
    python manage.py migrate
3- Ejecutar el servidor
    python manage.py runserver

# Como ejecutar el proyecto frontend (nextjs):

1- Abrir una terminal en la carpeta del proyecto.
    npm install
    npm run dev

-------------------------------------------------------------------------------------------