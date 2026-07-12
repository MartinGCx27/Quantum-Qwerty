from django.urls import path
from . import views
urlpatterns = [
        path('', views.index, name='index'),
        path('ContactUs/', views.ContactUs, name='contactus'),
        path('aboutUs/', views.aboutUs, name='about'),
        path('services', views.services, name='services'),
        path('inteligencia-artificial/', views.ia_solutions, name='ia_solutions'),
        path('error500/', views.error_500, name='error500'),
        path('error404/', views.error404_view, name='error 404'),
    ]