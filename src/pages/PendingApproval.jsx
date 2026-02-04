import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

export default function PendingApproval() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-xl">
        <CardContent className="pt-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-orange-600 animate-pulse" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Aguardando Autorização
            </h1>
            <p className="text-slate-600">
              Sua conta foi criada com sucesso! Estamos aguardando a aprovação do administrador para liberar seu acesso.
            </p>
          </div>

          {user && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-600 mb-1">Email registrado:</p>
              <p className="text-slate-900 font-medium">{user.email}</p>
            </div>
          )}

          <div className="space-y-2 text-sm text-slate-600">
            <p>✓ Você receberá um email quando sua conta for aprovada</p>
            <p>✓ Depois poderá acessar todas as funcionalidades</p>
          </div>

          <Button 
            variant="outline" 
            className="w-full"
            onClick={handleLogout}
          >
            Fazer logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}