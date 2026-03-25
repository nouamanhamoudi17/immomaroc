<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f7fa; margin: 0; padding: 0; }
  .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header  { background: linear-gradient(135deg, #1B7A3E, #1565C0); padding: 36px 32px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 26px; }
  .header p  { color: rgba(255,255,255,0.8); margin: 8px 0 0; }
  .body    { padding: 32px; }
  .body h2 { color: #1B7A3E; margin-top: 0; }
  .card    { background: #f8fafc; border-radius: 12px; padding: 20px; margin: 20px 0; border-left: 4px solid #1B7A3E; }
  .btn     { display: inline-block; background: #1B7A3E; color: #fff; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; margin: 16px 0; }
  .footer  { background: #1a202c; color: #9ca3af; text-align: center; padding: 20px; font-size: 13px; }
  .footer a { color: #F4A826; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>🏠 ImmoMaroc</h1>
    <p>La plateforme immobilière de référence au Maroc</p>
  </div>
  <div class="body">
    <h2>✅ Votre annonce a été approuvée !</h2>
    <p>Bonjour <strong>{{ $property->user->name }}</strong>,</p>
    <p>Nous avons le plaisir de vous informer que votre annonce a été approuvée et est maintenant visible sur ImmoMaroc !</p>
    <div class="card">
      <strong>{{ $property->title }}</strong><br/>
      📍 {{ $property->address }}, {{ $property->city }}<br/>
      💰 {{ number_format($property->price, 0, '.', ' ') }} MAD<br/>
      📐 {{ $property->area }} m²
    </div>
    <a href="{{ config('app.frontend_url') }}/properties/{{ $property->id }}" class="btn">
      Voir mon annonce →
    </a>
    <p style="color:#6b7280;font-size:14px;">Votre bien est maintenant visible par des milliers de potentiels acheteurs/locataires au Maroc.</p>
  </div>
  <div class="footer">
    <p>© {{ date('Y') }} ImmoMaroc · <a href="{{ config('app.frontend_url') }}">immomaroc.ma</a></p>
    <p>Casablanca, Maroc 🇲🇦</p>
  </div>
</div>
</body>
</html>
