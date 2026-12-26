from django.http import JsonResponse
from .theme_data import THEME

def theme(request):
    return JsonResponse(THEME)
