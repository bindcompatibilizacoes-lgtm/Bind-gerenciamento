import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, UserPlus, Mail, Shield, ShieldCheck, Trash2, Loader2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import UserEditForm from "@/components/forms/UserEditForm";
import AuditLogViewer from "@/components/audit/AuditLogViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function UserManagement() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [approvingUser, setApprovingUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("user");
  const [selectedUserType, setSelectedUserType] = useState("colaborador");
  const [selectedPartnerCompany, setSelectedPartnerCompany] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [activeTab, setActiveTab] = useState("users");
  
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => {});
  }, []);

  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        return await base44.entities.User.list('-created_date');
      } catch (error) {
        console.error('Error loading users:', error);
        return [];
      }
    }
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list()
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      const user = users.find(u => u.id === userId);
      await base44.entities.User.delete(userId);
      if (user) {
        await logAction("user_deleted", user);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setDeletingUser(null);
    }
  });

  const approveUserMutation = useMutation({
    mutationFn: async ({ userId, role, userType, partnerCompanyId }) => {
      await base44.functions.invoke("setAccessStatus", { userId, status: "approved" });
      await base44.entities.User.update(userId, { 
        user_type: userType,
        linked_partner_company_id: userType === "empresa_parceira" ? partnerCompanyId : null
      });
      const user = users.find(u => u.id === userId);
      if (user) {
        await logAction("user_approved", user, { role, userType });
      }
    },
    onSuccess: () => {
      refetch();
      setApprovingUser(null);
      setSelectedRole("user");
      setSelectedUserType("colaborador");
      setSelectedPartnerCompany("");
    }
  });

  const rejectUserMutation = useMutation({
    mutationFn: async (userId) => {
      await base44.functions.invoke("setAccessStatus", { userId, status: "rejected" });
      const user = users.find(u => u.id === userId);
      if (user) {
        await logAction("user_rejected", user);
      }
    },
    onSuccess: () => {
      refetch();
      setApprovingUser(null);
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      const user = users.find(u => u.id === userId);
      await base44.entities.User.update(userId, data);
      if (user) {
        const details = {};
        if (data.role && user.role !== data.role) {
          details.old_role = user.role;
          details.new_role = data.role;
        }
        await logAction("user_edited", user, details);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setEditingUser(null);
    }
  });

  const logAction = async (action, targetUser, details = {}) => {
    try {
      await base44.entities.AuditLog.create({
        action,
        target_user_id: targetUser.id,
        target_user_email: targetUser.email,
        action_details: details,
        timestamp: new Date().toISOString(),
      });
      queryClient.invalidateQueries({ queryKey: ["auditLogs"] });
    } catch (error) {
      console.error("Error logging action:", error);
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    setInviteError("");
    
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole);
      
      // Log the invite action
      await logAction("user_invited", { id: inviteEmail, email: inviteEmail }, { role: inviteRole });
      
      setShowInviteDialog(false);
      setInviteEmail("");
      setInviteRole("user");
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (error) {
      setInviteError(error.message || "Erro ao enviar convite");
    } finally {
      setInviteLoading(false);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  const pendingUsers = users.filter(u => u.access_status === 'pending');
  const approvedUsers = users.filter(u => u.access_status === 'approved');

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Acesso Restrito</h2>
            <p className="text-slate-600">Apenas administradores podem acessar a gestão de usuários.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
           <div>
             <h1 className="text-2xl font-semibold text-slate-900">Gestão de Usuários</h1>
             <p className="text-slate-500 mt-1">{users.length} usuários cadastrados</p>
           </div>
           <Button onClick={() => setShowInviteDialog(true)} className="gap-2">
             <UserPlus className="w-4 h-4" />
             Convidar usuário
           </Button>
         </div>

         {/* Tabs */}
         <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
           <TabsList>
             <TabsTrigger value="users">Usuários</TabsTrigger>
             <TabsTrigger value="audit">Auditoria</TabsTrigger>
           </TabsList>
           <TabsContent value="users" className="space-y-6">

        {/* Pending Users Section */}
        {pendingUsers.length > 0 && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="text-orange-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Usuários Aguardando Aprovação ({pendingUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 bg-white border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-semibold text-sm">
                        {user.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{user.full_name || user.email}</p>
                        <p className="text-sm text-slate-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => setApprovingUser(user)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => rejectUserMutation.mutate(user.id)}
                        disabled={rejectUserMutation.isPending}
                      >
                        {rejectUserMutation.isPending && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                        Rejeitar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
         <Card className="mb-6 bg-blue-50 border-blue-200">
           <CardContent className="pt-6">
             <div className="flex gap-3">
               <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
               <div>
                 <h3 className="font-semibold text-blue-900 mb-1">Como funciona?</h3>
                 <p className="text-sm text-blue-800">
                   Convide novos usuários por email. Eles receberão um link para criar sua conta. 
                   Você pode definir se o usuário terá permissões de <strong>Administrador</strong> (acesso total) 
                   ou <strong>Usuário</strong> (acesso limitado).
                 </p>
               </div>
             </div>
           </CardContent>
         </Card>

        {/* Users Table */}
         <Card>
           <CardHeader>
             <CardTitle>Usuários Aprovados ({approvedUsers.length})</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="overflow-x-auto">
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Usuário</TableHead>
                     <TableHead>Email</TableHead>
                     <TableHead>Tipo</TableHead>
                     <TableHead>Função</TableHead>
                     <TableHead>Data de cadastro</TableHead>
                     <TableHead className="text-right">Ações</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {isLoading ? (
                     <TableRow>
                       <TableCell colSpan={6} className="text-center py-8">
                         <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
                       </TableCell>
                     </TableRow>
                   ) : approvedUsers.length === 0 ? (
                     <TableRow>
                       <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                         Nenhum usuário aprovado
                       </TableCell>
                     </TableRow>
                   ) : (
                     approvedUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                              {user.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-slate-900">{user.full_name || "—"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-600">{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-indigo-600 text-indigo-600">
                            {user.user_type === 'diretoria' && 'Diretoria'}
                            {user.user_type === 'colaborador' && 'Colaborador'}
                            {user.user_type === 'empresa_parceira' && 'Empresa Parceira'}
                            {user.user_type === 'profissional_parceiro' && 'Profissional Parceiro'}
                            {!user.user_type && 'Colaborador'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={user.role === 'admin' ? 'border-purple-600 text-purple-600' : 'border-slate-600 text-slate-600'}
                          >
                            {user.role === 'admin' ? (
                              <>
                                <ShieldCheck className="w-3 h-3 mr-1" />
                                Administrador
                              </>
                            ) : (
                              <>
                                <Shield className="w-3 h-3 mr-1" />
                                Usuário
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {user.created_date ? format(new Date(user.created_date), "dd/MM/yyyy", { locale: ptBR }) : "—"}
                        </TableCell>
                        <TableCell className="text-right flex gap-1 justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingUser(user)}
                            className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          {user.id !== currentUser?.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeletingUser(user)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Log de Auditoria</CardTitle>
            </CardHeader>
            <CardContent>
              <AuditLogViewer />
            </CardContent>
          </Card>
        </TabsContent>
        </Tabs>

        {/* Invite Dialog */}
        <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convidar novo usuário</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleInviteUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="usuario@exemplo.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Função *</Label>
                <Select value={inviteRole} onValueChange={setInviteRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Usuário - Acesso limitado
                      </div>
                    </SelectItem>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Administrador - Acesso total
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {inviteError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {inviteError}
                </div>
              )}

              <div className="flex gap-3 justify-end pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setShowInviteDialog(false);
                    setInviteEmail("");
                    setInviteRole("user");
                    setInviteError("");
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={inviteLoading}>
                  {inviteLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Enviar convite
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
         <AlertDialog open={!!deletingUser} onOpenChange={() => setDeletingUser(null)}>
           <AlertDialogContent>
             <AlertDialogHeader>
               <AlertDialogTitle>Excluir usuário</AlertDialogTitle>
               <AlertDialogDescription>
                 Tem certeza que deseja excluir o usuário "{deletingUser?.full_name || deletingUser?.email}"? 
                 Esta ação não pode ser desfeita.
               </AlertDialogDescription>
             </AlertDialogHeader>
             <AlertDialogFooter>
               <AlertDialogCancel>Cancelar</AlertDialogCancel>
               <AlertDialogAction
                 className="bg-red-600 hover:bg-red-700"
                 onClick={() => deletingUser && deleteUserMutation.mutate(deletingUser.id)}
               >
                 Excluir
               </AlertDialogAction>
             </AlertDialogFooter>
           </AlertDialogContent>
         </AlertDialog>

         {/* Approve User Dialog */}
         <Dialog open={!!approvingUser} onOpenChange={() => {
           setApprovingUser(null);
           setSelectedRole("user");
           setSelectedUserType("colaborador");
           setSelectedPartnerCompany("");
         }}>
           <DialogContent>
             <DialogHeader>
               <DialogTitle>Aprovar usuário</DialogTitle>
             </DialogHeader>
             <div className="space-y-4">
               <p className="text-slate-600">
                 Usuário: <strong>{approvingUser?.full_name || approvingUser?.email}</strong>
               </p>

               <div className="space-y-2">
                 <Label htmlFor="user-type">Tipo de usuário *</Label>
                 <Select value={selectedUserType} onValueChange={setSelectedUserType}>
                   <SelectTrigger>
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="diretoria">Diretoria</SelectItem>
                     <SelectItem value="colaborador">Colaborador</SelectItem>
                     <SelectItem value="empresa_parceira">Empresa Parceira</SelectItem>
                     <SelectItem value="profissional_parceiro">Profissional Parceiro</SelectItem>
                   </SelectContent>
                 </Select>
               </div>

               {selectedUserType === "empresa_parceira" && (
                 <div className="space-y-2">
                   <Label htmlFor="partner-company">Empresa Parceira *</Label>
                   <Select value={selectedPartnerCompany} onValueChange={setSelectedPartnerCompany}>
                     <SelectTrigger>
                       <SelectValue placeholder="Selecione a empresa" />
                     </SelectTrigger>
                     <SelectContent>
                       {partnerCompanies.map(company => (
                         <SelectItem key={company.id} value={company.id}>
                           {company.name}
                         </SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
               )}

               <div className="space-y-2">
                 <Label htmlFor="user-role">Definir função do usuário *</Label>
                 <Select value={selectedRole} onValueChange={setSelectedRole}>
                   <SelectTrigger>
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="user">
                       <div className="flex items-center gap-2">
                         <Shield className="w-4 h-4" />
                         Usuário - Acesso limitado
                       </div>
                     </SelectItem>
                     <SelectItem value="admin">
                       <div className="flex items-center gap-2">
                         <ShieldCheck className="w-4 h-4" />
                         Administrador - Acesso total
                       </div>
                     </SelectItem>
                   </SelectContent>
                 </Select>
               </div>

               <div className="flex gap-3 justify-end pt-4">
                 <Button 
                   variant="outline" 
                   onClick={() => {
                     setApprovingUser(null);
                     setSelectedRole("user");
                     setSelectedUserType("colaborador");
                     setSelectedPartnerCompany("");
                   }}
                 >
                   Cancelar
                 </Button>
                 <Button
                   className="bg-green-600 hover:bg-green-700"
                   onClick={() => approvingUser && approveUserMutation.mutate({ 
                     userId: approvingUser.id, 
                     role: selectedRole,
                     userType: selectedUserType,
                     partnerCompanyId: selectedPartnerCompany
                   })}
                   disabled={approveUserMutation.isPending || (selectedUserType === "empresa_parceira" && !selectedPartnerCompany)}
                 >
                   {approveUserMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                   Aprovar
                 </Button>
               </div>
             </div>
           </DialogContent>
         </Dialog>

         {/* Edit User Dialog */}
         <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
           <DialogContent>
             <DialogHeader>
               <DialogTitle>Editar usuário</DialogTitle>
             </DialogHeader>
             {editingUser && (
               <UserEditForm
                 user={editingUser}
                 onSubmit={(data) => updateUserMutation.mutate({ userId: editingUser.id, data })}
                 onCancel={() => setEditingUser(null)}
                 isLoading={updateUserMutation.isPending}
               />
             )}
           </DialogContent>
         </Dialog>
      </div>
    </div>
  );
}