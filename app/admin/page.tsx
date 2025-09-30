'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, LogOut, Users, DollarSign, TrendingUp, Calendar, Crown, Play, Trash2, Download } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from "next/link"

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalUsers: 0,
    freeUsers: 0,
    proUsers: 0,
    enterpriseUsers: 0,
    monthlyRevenue: 0
  })
  const router = useRouter()

  useEffect(() => {
    // Check if admin is logged in
    const adminUser = localStorage.getItem('adminUser')
    if (!adminUser) {
      router.push('/login')
      return
    }

    // Load data
    const usersData = JSON.parse(localStorage.getItem('users') || '[]')
    const paymentsData = JSON.parse(localStorage.getItem('payments') || '[]')
    
    setUsers(usersData)
    setPayments(paymentsData)

    // Calculate stats
    const totalRevenue = paymentsData.reduce((sum: number, payment: any) => sum + payment.amount, 0)
    const totalUsers = usersData.length
    const freeUsers = usersData.filter((u: any) => u.plan === 'free' || !u.plan).length
    const proUsers = usersData.filter((u: any) => u.plan === 'pro').length
    const enterpriseUsers = usersData.filter((u: any) => u.plan === 'enterprise').length
    
    // Monthly revenue (current month)
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const monthlyRevenue = paymentsData
      .filter((p: any) => {
        const paymentDate = new Date(p.date)
        return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear
      })
      .reduce((sum: number, payment: any) => sum + payment.amount, 0)

    setStats({
      totalRevenue,
      totalUsers,
      freeUsers,
      proUsers,
      enterpriseUsers,
      monthlyRevenue
    })
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('adminUser')
    router.push('/')
  }

  const handleDeleteUser = (userId: string, username: string) => {
    // Prevent deletion of admin user
    if (username === 'Shrushti.vachhani' || username === 'admin' || username === 'Shrushti.vachhani') {
      alert('Cannot delete admin user! Admin user cannot be deleted for security reasons.')
      return
    }

    if (confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      // Remove user from localStorage
      const updatedUsers = users.filter(user => user.id !== userId)
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      setUsers(updatedUsers)

      // Also remove any payments associated with this user
      const updatedPayments = payments.filter(payment => payment.userId !== userId)
      localStorage.setItem('payments', JSON.stringify(updatedPayments))
      setPayments(updatedPayments)

      // Recalculate stats
      const totalRevenue = updatedPayments.reduce((sum: number, payment: any) => sum + payment.amount, 0)
      const totalUsers = updatedUsers.length
      const freeUsers = updatedUsers.filter((u: any) => u.plan === 'free' || !u.plan).length
      const proUsers = updatedUsers.filter((u: any) => u.plan === 'pro').length
      const enterpriseUsers = updatedUsers.filter((u: any) => u.plan === 'enterprise').length
      
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthlyRevenue = updatedPayments
        .filter((p: any) => {
          const paymentDate = new Date(p.date)
          return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear
        })
        .reduce((sum: number, payment: any) => sum + payment.amount, 0)

      setStats({
        totalRevenue,
        totalUsers,
        freeUsers,
        proUsers,
        enterpriseUsers,
        monthlyRevenue
      })

      alert(`User "${username}" has been deleted successfully.`)
    }
  }

  const exportDatabase = () => {
    const data = {
      users,
      payments,
      stats,
      exportedAt: new Date().toISOString(),
      exportedBy: 'Shrushti.vachhani (Admin)',
      totalRecords: {
        users: users.length,
        payments: payments.length
      }
    }
    
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], {type: 'application/json'})
    
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `database-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    alert('Database exported successfully!')
  }

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'pro':
        return <Badge className="bg-blue-500 text-white">Pro</Badge>
      case 'enterprise':
        return <Badge className="bg-purple-500 text-white"><Crown className="w-3 h-3 mr-1" />Enterprise</Badge>
      default:
        return <Badge variant="secondary">Free</Badge>
    }
  }

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b-2 border-purple-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4 sm:py-6">
            <div className="flex items-center">
              <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 mr-2" />
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">
                <span className="hidden sm:inline">Admin Dashboard</span>
                <span className="sm:hidden">Admin</span>
              </h1>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button variant="outline" onClick={exportDatabase} size="sm" className="hidden md:flex">
                <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Export Data</span>
                <span className="sm:hidden">Export</span>
              </Button>
              <Link href="/">
                <Button variant="outline" size="sm">
                  <Play className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">View Site</span>
                  <span className="sm:hidden">Site</span>
                </Button>
              </Link>
              <div className="hidden sm:flex items-center space-x-2">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                <span className="text-sm sm:text-base text-gray-700">Shrushti.vachhani</span>
                <Badge className="bg-purple-600 text-white text-xs">Admin</Badge>
              </div>
              <Button variant="outline" onClick={handleLogout} size="sm">
                <LogOut className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-green-600">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">All time earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.monthlyRevenue)}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plan Distribution</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Free:</span>
                  <span>{stats.freeUsers}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Pro:</span>
                  <span className="text-blue-600 font-medium">{stats.proUsers}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Enterprise:</span>
                  <span className="text-purple-600 font-medium">{stats.enterpriseUsers}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users Management</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>
                  Manage and view all registered users and their subscription status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[100px]">Username</TableHead>
                        <TableHead className="min-w-[150px]">Email</TableHead>
                        <TableHead className="min-w-[80px]">Plan</TableHead>
                        <TableHead className="min-w-[120px]">Attempts Remaining</TableHead>
                        <TableHead className="min-w-[100px]">Joined Date</TableHead>
                        <TableHead className="min-w-[120px]">Subscription Date</TableHead>
                        <TableHead className="min-w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.username}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {user.email || 'No email provided'}
                        </TableCell>
                        <TableCell>{getPlanBadge(user.plan || 'free')}</TableCell>
                        <TableCell>
                          {user.plan === 'enterprise' ? 'Unlimited' : user.attemptsRemaining || 0}
                        </TableCell>
                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                        <TableCell>
                          {user.subscriptionDate ? formatDate(user.subscriptionDate) : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {user.username === 'Shrushti.vachhani' || user.username === 'admin' ? (
                            <Badge variant="secondary" className="text-xs">
                              Protected Admin
                            </Badge>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteUser(user.id, user.username)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>
                  View all successful payments and subscription details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[100px]">Username</TableHead>
                        <TableHead className="min-w-[80px]">Plan</TableHead>
                        <TableHead className="min-w-[100px]">Amount</TableHead>
                        <TableHead className="min-w-[120px]">Payment Date</TableHead>
                        <TableHead className="min-w-[80px]">Status</TableHead>
                        <TableHead className="min-w-[150px]">Stripe Session</TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">{payment.username}</TableCell>
                        <TableCell>{getPlanBadge(payment.plan)}</TableCell>
                        <TableCell className="font-medium text-green-600">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                        <TableCell>{formatDate(payment.date)}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-500 text-white">
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {payment.stripeSessionId.substring(0, 20)}...
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
                {payments.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No payments recorded yet
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
