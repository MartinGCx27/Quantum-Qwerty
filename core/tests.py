from django.test import TestCase
from django.urls import reverse


class IaSolutionsViewTests(TestCase):
    def test_ia_solutions_returns_200(self):
        response = self.client.get(reverse('ia_solutions'))
        self.assertEqual(response.status_code, 200)

    def test_ia_solutions_uses_expected_template(self):
        response = self.client.get(reverse('ia_solutions'))
        self.assertTemplateUsed(response, 'ia-solutions.html')
