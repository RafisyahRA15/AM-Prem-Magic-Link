from django.urls import path
from .django_views import theme

urlpatterns = [path("theme", theme)]
