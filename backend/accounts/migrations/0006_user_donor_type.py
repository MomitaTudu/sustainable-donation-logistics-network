from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0005_user_code_of_conduct_accepted_user_is_over_18"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="donor_type",
            field=models.CharField(
                blank=True,
                choices=[
                    ("household", "Household or individual"),
                    ("event_host", "Event host"),
                    ("institution", "Institution"),
                    ("food_business", "Food business"),
                ],
                default="",
                max_length=20,
            ),
        ),
    ]
