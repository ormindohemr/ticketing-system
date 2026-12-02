<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="csrf-token"
          content="{{ csrf_token() }}">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Ticketing System</title>

    @viteReactRefresh
    @vite('resources/js/app.jsx')

</head>

<body>

    <div id="app"></div>

    @if(isset($ticket))
        <script>
            window.ticketData = @json($ticket);
        </script>
    @endif

    @if(isset($users))
    <script>
        window.usersData = @json($users);
    </script>
    @endif



    @if(isset($tickets))
        <script>
            window.ticketsData = @json($tickets);
        </script>
    @endif

    @if(isset($users))
    <script>
        window.usersData = @json($users);
    </script>
    @endif

</body>

</html>