from django.db import migrations


def ensure_donor_type_column(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    field = User._meta.get_field("donor_type")

    with schema_editor.connection.cursor() as cursor:
        columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(
                cursor, User._meta.db_table
            )
        }

    if field.column not in columns:
        schema_editor.add_field(User, field)


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0006_user_donor_type"),
    ]

    operations = [
        migrations.RunPython(ensure_donor_type_column, migrations.RunPython.noop),
    ]
